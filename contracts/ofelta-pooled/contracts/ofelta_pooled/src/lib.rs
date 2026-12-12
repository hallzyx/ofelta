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

fn settle_refunds(env: &Env, order_id: u64, order: &Order) {
    let token_client = token::Client::new(env, &order.token);
    let contract_address = env.current_contract_address();
    for participant in order.participants.iter() {
        if let Some(commitment) = env
            .storage()
            .persistent()
            .get::<DataKey, Commitment>(&DataKey::Commitment(order_id, participant.clone()))
        {
            if commitment.deposited > 0 {
                token_client.transfer(
                    &contract_address,
                    &participant,
                    &commitment.deposited,
                );
            }
        }
    }
}

#[contractimpl]
impl Contract {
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

        let valid_tiers = tier1_min > 0
            && tier2_min > tier1_min
            && tier3_min > tier2_min
            && tier1_price > tier2_price
            && tier2_price > tier3_price
            && tier3_price > 0;
        if !valid_tiers {
            return Err(Error::InvalidTiers);
        }
        if deadline <= env.ledger().timestamp() {
            return Err(Error::InvalidDeadline);
        }

        let order_id: u64 = env
            .storage()
            .persistent()
            .get(&DataKey::NextOrderId)
            .unwrap_or(1);
        env.storage()
            .persistent()
            .set(&DataKey::NextOrderId, &(order_id + 1));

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
    pub fn commit(
        env: Env,
        order_id: u64,
        participant: Address,
        units: u32,
    ) -> Result<(), Error> {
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

        let deposited: i128 = (units as i128)
            .checked_mul(order.tier1_price)
            .ok_or(Error::InvalidUnits)?;
        token::Client::new(&env, &order.token).transfer(
            &participant,
            &env.current_contract_address(),
            &deposited,
        );

        env.storage().persistent().set(
            &key,
            &Commitment { units, deposited },
        );
        order.participants.push_back(participant.clone());
        order.total_units += units;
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
    ///   paid `total_units * final_price` and every participant is refunded the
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

        let token_client = token::Client::new(&env, &order.token);
        let contract_address = env.current_contract_address();
        let count = order.participants.len();

        let final_state = match price_for_count(&order, count) {
            Some(final_price) => {
                let total_due: i128 = (order.total_units as i128)
                    .checked_mul(final_price)
                    .ok_or(Error::InvalidUnits)?;
                token_client.transfer(
                    &contract_address,
                    &order.distributor.clone(),
                    &total_due,
                );
                for participant in order.participants.iter() {
                    if let Some(commitment) = env.storage().persistent().get::<
                        DataKey,
                        Commitment,
                    >(&DataKey::Commitment(
                        order_id,
                        participant.clone(),
                    )) {
                        let due: i128 = (commitment.units as i128) * final_price;
                        let refund = commitment.deposited - due;
                        if refund > 0 {
                            token_client.transfer(
                                &contract_address,
                                &participant,
                                &refund,
                            );
                        }
                    }
                }
                OrderState::Executed
            }
            None => {
                settle_refunds(&env, order_id, &order);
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
        settle_refunds(&env, order_id, &order);
        order.state = OrderState::Cancelled;
        store_order(&env, order_id, &order);
        env.events().publish(("ofelta", "cancel_order"), (order_id,));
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
