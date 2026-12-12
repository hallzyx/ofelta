#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, token, Address, Env, String, Vec,
};

#[contracterror]
#[derive(Clone, Copy, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    InvalidTiers = 1,
    InvalidDeadline = 2,
    InvalidUnits = 3,
    OrderNotFound = 4,
    OrderClosed = 5,
    AlreadySettled = 6,
    AlreadyCommitted = 7,
    NotOrganizer = 8,
    DeadlineNotReached = 9,
    InvalidPolicy = 10,
    MissingCommitment = 11,
    Capacity = 12,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum OrderState {
    Open,
    Executed,
    Refunded,
    Cancelled,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Order {
    pub organizer: Address,
    pub distributor: Address,
    pub token: Address,
    pub product: String,
    pub deadline: u64,
    // Tier thresholds are counted in participating shops (bodegas).
    pub tier1_min: u32,
    pub tier1_price: i128,
    pub tier2_min: u32,
    pub tier2_price: i128,
    pub tier3_min: u32,
    pub tier3_price: i128,
    pub participants: Vec<Address>,
    pub total_units: u32,
    pub state: OrderState,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Commitment {
    pub units: u32,
    pub deposited: i128,
}

#[contracttype]
pub enum DataKey {
    Order(u64),
    Commitment(u64, Address),
    NextOrderId,
    Policy,
}

#[contract]
pub struct Contract;

fn price_for_count(order: &Order, count: u32) -> Option<i128> {
    if count >= order.tier3_min && order.tier3_min > 0 {
        Some(order.tier3_price)
    } else if count >= order.tier2_min && order.tier2_min > 0 {
        Some(order.tier2_price)
    } else if count >= order.tier1_min && order.tier1_min > 0 {
        Some(order.tier1_price)
    } else {
        None
    }
}

fn load_order(env: &Env, order_id: u64) -> Result<Order, Error> {
    env.storage()
        .persistent()
        .get(&DataKey::Order(order_id))
        .ok_or(Error::OrderNotFound)
}

fn store_order(env: &Env, order_id: u64, order: &Order) {
    env.storage()
        .persistent()
        .set(&DataKey::Order(order_id), order);
}

// V2: a bounded batch keeps closing within the transaction resource budget.
const MAX_SHOPS: u32 = 12;
const MAX_DURATION: u64 = 7 * 86400;
const FEE_DIVISOR: i128 = 100;
const FEE_BPS: u32 = (10_000 / FEE_DIVISOR) as u32;

#[contracttype]
#[derive(Clone)]
pub struct Policy {
    pub operator: Address,
    pub treasury: Address,
    pub asset: Address,
    pub fee_bps: u32,
}

fn refund(env: &Env, order_id: u64, order: &Order, price: i128) -> Result<(), Error> {
    let token = token::Client::new(env, &order.token);
    for participant in order.participants.iter() {
        let c: Commitment = env
            .storage()
            .persistent()
            .get(&DataKey::Commitment(order_id, participant.clone()))
            .ok_or(Error::MissingCommitment)?;
        let due = price
            .checked_mul(i128::from(c.units))
            .ok_or(Error::InvalidUnits)?;
        let change = c.deposited.checked_sub(due).ok_or(Error::InvalidUnits)?;
        if change < 0 {
            return Err(Error::InvalidUnits);
        }
        if change > 0 {
            token.transfer(&env.current_contract_address(), &participant, &change);
        }
    }
    Ok(())
}

#[contractimpl]
impl Contract {
    pub fn __constructor(env: Env, operator: Address, treasury: Address, asset: Address) {
        assert!(treasury != env.current_contract_address() && treasury != asset);
        env.storage().instance().set(
            &DataKey::Policy,
            &Policy {
                operator,
                treasury,
                asset,
                fee_bps: FEE_BPS,
            },
        );
    }

    pub fn policy(env: Env) -> Policy {
        env.storage().instance().get(&DataKey::Policy).unwrap()
    }
    /// Create a pooled purchase order.
    ///
    /// Prices are per-unit amounts in the token's smallest unit, ordered from the
    /// highest price (tier 1, minimum reached) to the lowest (tier 3). Participants
    /// deposit at the tier-1 price; at closing, the achieved tier price is applied
    /// and the difference is automatically refunded.
    #[allow(clippy::too_many_arguments)]
    pub fn create_order(
        env: Env,
        organizer: Address,
        distributor: Address,
        token: Address,
        product: String,
        deadline: u64,
        tier1_min: u32,
        tier1_price: i128,
        tier2_min: u32,
        tier2_price: i128,
        tier3_min: u32,
        tier3_price: i128,
    ) -> Result<u64, Error> {
        organizer.require_auth();
        let policy = Self::policy(env.clone());
        if organizer != policy.operator {
            return Err(Error::NotOrganizer);
        }
        if token != policy.asset
            || distributor == policy.treasury
            || distributor == env.current_contract_address()
        {
            return Err(Error::InvalidPolicy);
        }

        let valid_tiers = tier1_min > 0
            && tier2_min > tier1_min
            && tier3_min > tier2_min
            && tier1_price > tier2_price
            && tier2_price > tier3_price
            && tier3_price > 0
            && tier3_min <= MAX_SHOPS;
        if !valid_tiers {
            return Err(Error::InvalidTiers);
        }
        if deadline <= env.ledger().timestamp()
            || deadline - env.ledger().timestamp() > MAX_DURATION
        {
            return Err(Error::InvalidDeadline);
        }

        let order_id: u64 = env
            .storage()
            .persistent()
            .get(&DataKey::NextOrderId)
            .unwrap_or(1);
        env.storage().persistent().set(
            &DataKey::NextOrderId,
            &order_id.checked_add(1).ok_or(Error::Capacity)?,
        );

        let order = Order {
            organizer,
            distributor,
            token,
            product,
            deadline,
            tier1_min,
            tier1_price,
            tier2_min,
            tier2_price,
            tier3_min,
            tier3_price,
            participants: Vec::new(&env),
            total_units: 0,
            state: OrderState::Open,
        };
        store_order(&env, order_id, &order);
        env.events()
            .publish(("ofelta", "create_order"), (order_id,));
        Ok(order_id)
    }

    /// Join an order: deposit `units * tier1_price` (the worst-case price).
    /// The difference vs. the final tier price is refunded at closing.
    pub fn commit(env: Env, order_id: u64, participant: Address, units: u32) -> Result<(), Error> {
        participant.require_auth();
        if units == 0 {
            return Err(Error::InvalidUnits);
        }
        let mut order = load_order(&env, order_id)?;
        if order.state != OrderState::Open || env.ledger().timestamp() >= order.deadline {
            return Err(Error::OrderClosed);
        }
        let key = DataKey::Commitment(order_id, participant.clone());
        if env.storage().persistent().has(&key) {
            return Err(Error::AlreadyCommitted);
        }

        if order.participants.len() >= MAX_SHOPS {
            return Err(Error::Capacity);
        }
        order.total_units = order
            .total_units
            .checked_add(units)
            .ok_or(Error::InvalidUnits)?;
        order
            .tier1_price
            .checked_mul(i128::from(order.total_units))
            .ok_or(Error::InvalidUnits)?;
        let deposited: i128 = (units as i128)
            .checked_mul(order.tier1_price)
            .ok_or(Error::InvalidUnits)?;
        token::Client::new(&env, &order.token).transfer(
            &participant,
            &env.current_contract_address(),
            &deposited,
        );

        env.storage()
            .persistent()
            .set(&key, &Commitment { units, deposited });
        order.participants.push_back(participant.clone());
        store_order(&env, order_id, &order);

        env.events().publish(
            ("ofelta", "commit"),
            (order_id, participant, units, deposited),
        );
        Ok(())
    }

    /// Close an order after its deadline.
    ///
    /// - If the participant threshold for tier 1 was reached, the distributor is
    ///   paid the final total less the platform fee and every participant is refunded the
    ///   difference vs. tier-1 price.
    /// - Otherwise every deposit is refunded in full.
    pub fn close_order(env: Env, order_id: u64) -> Result<OrderState, Error> {
        let mut order = load_order(&env, order_id)?;
        if order.state != OrderState::Open {
            return Err(Error::AlreadySettled);
        }
        if env.ledger().timestamp() < order.deadline {
            return Err(Error::DeadlineNotReached);
        }

        let count = order.participants.len();
        let final_state = match price_for_count(&order, count) {
            Some(final_price) => {
                let gross = i128::from(order.total_units)
                    .checked_mul(final_price)
                    .ok_or(Error::InvalidUnits)?;
                // One percent, rounded down once in atomic units. Never charge on change.
                let fee = gross / FEE_DIVISOR;
                let net = gross - fee;
                let policy = Self::policy(env.clone());
                let token = token::Client::new(&env, &order.token);
                let escrow = env.current_contract_address();
                refund(&env, order_id, &order, final_price)?;
                token.transfer(&escrow, &order.distributor, &net);
                if fee > 0 {
                    token.transfer(&escrow, &policy.treasury, &fee);
                }
                env.events()
                    .publish(("ofelta", "payout"), (order_id, gross, net, fee));
                OrderState::Executed
            }
            None => {
                refund(&env, order_id, &order, 0)?;
                OrderState::Refunded
            }
        };
        order.state = final_state;
        store_order(&env, order_id, &order);
        env.events()
            .publish(("ofelta", "close_order"), (order_id, count, final_state));
        Ok(final_state)
    }

    /// Organizer cancels an open order before its deadline; all deposits refunded.
    pub fn cancel_order(env: Env, order_id: u64) -> Result<(), Error> {
        let mut order = load_order(&env, order_id)?;
        if order.state != OrderState::Open {
            return Err(Error::AlreadySettled);
        }
        let organizer = order.organizer.clone();
        organizer.require_auth();
        if env.ledger().timestamp() >= order.deadline {
            return Err(Error::OrderClosed);
        }
        refund(&env, order_id, &order, 0)?;
        order.state = OrderState::Cancelled;
        store_order(&env, order_id, &order);
        env.events()
            .publish(("ofelta", "cancel_order"), (order_id,));
        Ok(())
    }

    pub fn get_order(env: Env, order_id: u64) -> Option<Order> {
        env.storage().persistent().get(&DataKey::Order(order_id))
    }

    pub fn get_commitment(env: Env, order_id: u64, participant: Address) -> Option<Commitment> {
        env.storage()
            .persistent()
            .get(&DataKey::Commitment(order_id, participant))
    }

    /// Price that would apply with the current participant count, if any.
    pub fn current_price(env: Env, order_id: u64) -> Option<i128> {
        let order = load_order(&env, order_id).ok()?;
        price_for_count(&order, order.participants.len())
    }
}

mod test;
