#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    token::StellarAssetClient,
    Address, Env, String,
};

struct Setup {
    env: Env,
    contract_id: Address,
    token_id: Address,
    organizer: Address,
    distributor: Address,
}

impl Setup {
    fn client(&self) -> ContractClient<'_> {
        ContractClient::new(&self.env, &self.contract_id)
    }
    fn token(&self) -> token::Client<'_> {
        token::Client::new(&self.env, &self.token_id)
    }
    fn asset_admin(&self) -> StellarAssetClient<'_> {
        StellarAssetClient::new(&self.env, &self.token_id)
    }
    fn mint(&self, to: &Address, amount: i128) {
        self.asset_admin().mint(to, &amount);
    }
}

fn setup() -> Setup {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().with_mut(|li| li.timestamp = 1_000);

    let admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(admin).address();
    let contract_id = env.register(Contract, ());

    let organizer = Address::generate(&env);
    let distributor = Address::generate(&env);
    Setup {
        env,
        contract_id,
        token_id,
        organizer,
        distributor,
    }
}

fn create_order(s: &Setup, deadline: u64) -> u64 {
    s.client().create_order(
        &s.organizer,
        &s.distributor,
        &s.token_id,
        &String::from_str(&s.env, "Aceite 1L caja x12"),
        &deadline,
        &1,
        &50,
        &2,
        &40,
        &3,
        &30,
    )
}

#[test]
fn executed_order_pays_distributor_and_refunds_difference() {
    let s = setup();
    let order_id = create_order(&s, 2_000);

    let shops = [
        Address::generate(&s.env),
        Address::generate(&s.env),
        Address::generate(&s.env),
    ];
    for shop in shops.iter() {
        s.mint(shop, 10_000);
    }

    // Each shop deposits 2 units at the tier-1 price: 2 * 50 = 100.
    for shop in shops.iter() {
        s.client().commit(&order_id, shop, &2);
        assert_eq!(s.token().balance(shop), 9_900);
    }
    assert_eq!(s.token().balance(&s.contract_id), 300);

    // Tier 3 reached (3 shops): final price 30/unit.
    assert_eq!(s.client().current_price(&order_id), Some(30));

    s.env.ledger().with_mut(|li| li.timestamp = 2_500);
    let state = s.client().close_order(&order_id);
    assert_eq!(state, OrderState::Executed);

    // Distributor: 6 units * 30 = 180. Each shop refunded 100 - 60 = 40.
    assert_eq!(s.token().balance(&s.distributor), 180);
    for shop in shops.iter() {
        assert_eq!(s.token().balance(shop), 9_940);
    }
    assert_eq!(s.token().balance(&s.contract_id), 0);
}

#[test]
fn below_threshold_refunds_everything() {
    let s = setup();
    let order_id = s.client().create_order(
        &s.organizer,
        &s.distributor,
        &s.token_id,
        &String::from_str(&s.env, "Arroz 5kg"),
        &2_000,
        &2,
        &50,
        &3,
        &40,
        &4,
        &30,
    );

    let shop = Address::generate(&s.env);
    s.mint(&shop, 1_000);
    s.client().commit(&order_id, &shop, &2);
    assert_eq!(s.client().current_price(&order_id), None);

    s.env.ledger().with_mut(|li| li.timestamp = 2_100);
    let state = s.client().close_order(&order_id);
    assert_eq!(state, OrderState::Refunded);
    assert_eq!(s.token().balance(&shop), 1_000);
    assert_eq!(s.token().balance(&s.distributor), 0);
    assert_eq!(s.token().balance(&s.contract_id), 0);
}

#[test]
fn cannot_commit_twice_or_after_deadline() {
    let s = setup();
    let order_id = create_order(&s, 2_000);
    let shop = Address::generate(&s.env);
    s.mint(&shop, 1_000);

    s.client().commit(&order_id, &shop, &1);
    assert!(matches!(
        s.client().try_commit(&order_id, &shop, &1),
        Err(_)
    ));

    let late = Address::generate(&s.env);
    s.mint(&late, 1_000);
    s.env.ledger().with_mut(|li| li.timestamp = 3_000);
    assert!(matches!(
        s.client().try_commit(&order_id, &late, &1),
        Err(_)
    ));
}

#[test]
fn cannot_close_before_deadline_and_cannot_settle_twice() {
    let s = setup();
    let order_id = create_order(&s, 2_000);
    let shop = Address::generate(&s.env);
    s.mint(&shop, 1_000);
    s.client().commit(&order_id, &shop, &1);

    assert!(matches!(
        s.client().try_close_order(&order_id),
        Err(_)
    ));

    s.env.ledger().with_mut(|li| li.timestamp = 2_500);
    assert_eq!(s.client().close_order(&order_id), OrderState::Executed);
    assert!(matches!(
        s.client().try_close_order(&order_id),
        Err(_)
    ));
}

#[test]
fn invalid_tiers_are_rejected() {
    let s = setup();
    assert!(matches!(
        s.client().try_create_order(
            &s.organizer,
            &s.distributor,
            &s.token_id,
            &String::from_str(&s.env, "Aceite"),
            &2_000,
            &2,
            &50,
            &1,
            &40,
            &3,
            &30,
        ),
        Err(_)
    ));
}
