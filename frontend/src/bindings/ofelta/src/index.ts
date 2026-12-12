import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CD6CHASNYBNRLZCKVOHEGWOX5QEJVCC3MO5PQXKSF2V3442OO3SIR67L",
  }
} as const

export const Errors = {
  1: {message:"InvalidTiers"},
  2: {message:"InvalidDeadline"},
  3: {message:"InvalidUnits"},
  4: {message:"OrderNotFound"},
  5: {message:"OrderClosed"},
  6: {message:"AlreadySettled"},
  7: {message:"AlreadyCommitted"},
  8: {message:"NotOrganizer"},
  9: {message:"DeadlineNotReached"}
}


export interface Order {
  deadline: u64;
  distributor: string;
  organizer: string;
  participants: Array<string>;
  product: string;
  state: OrderState;
  tier1_min: u32;
  tier1_price: i128;
  tier2_min: u32;
  tier2_price: i128;
  tier3_min: u32;
  tier3_price: i128;
  token: string;
  total_units: u32;
}

export type DataKey = {tag: "Order", values: readonly [u64]} | {tag: "Commitment", values: readonly [u64, string]} | {tag: "NextOrderId", values: void};


export interface Commitment {
  deposited: i128;
  units: u32;
}

export type OrderState = {tag: "Open", values: void} | {tag: "Executed", values: void} | {tag: "Refunded", values: void} | {tag: "Cancelled", values: void};

export interface Client {
  /**
   * Construct and simulate a commit transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Join an order: deposit `units * tier1_price` (the worst-case price).
   * The difference vs. the final tier price is refunded at closing.
   */
  commit: ({order_id, participant, units}: {order_id: u64, participant: string, units: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_order transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_order: ({order_id}: {order_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Order>>>

  /**
   * Construct and simulate a close_order transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Close an order after its deadline.
   * 
   * - If the participant threshold for tier 1 was reached, the distributor is
   * paid `total_units * final_price` and every participant is refunded the
   * difference vs. tier-1 price.
   * - Otherwise every deposit is refunded in full.
   */
  close_order: ({order_id}: {order_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<OrderState>>>

  /**
   * Construct and simulate a cancel_order transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Organizer cancels an open order before its deadline; all deposits refunded.
   */
  cancel_order: ({order_id}: {order_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a create_order transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Create a pooled purchase order.
   * 
   * Prices are per-unit amounts in the token's smallest unit, ordered from the
   * highest price (tier 1, minimum reached) to the lowest (tier 3). Participants
   * deposit at the tier-1 price; at closing, the achieved tier price is applied
   * and the difference is automatically refunded.
   */
  create_order: ({organizer, distributor, token, product, deadline, tier1_min, tier1_price, tier2_min, tier2_price, tier3_min, tier3_price}: {organizer: string, distributor: string, token: string, product: string, deadline: u64, tier1_min: u32, tier1_price: i128, tier2_min: u32, tier2_price: i128, tier3_min: u32, tier3_price: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a current_price transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Price that would apply with the current participant count, if any.
   */
  current_price: ({order_id}: {order_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Option<i128>>>

  /**
   * Construct and simulate a get_commitment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_commitment: ({order_id, participant}: {order_id: u64, participant: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Commitment>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAACQAAAAAAAAAMSW52YWxpZFRpZXJzAAAAAQAAAAAAAAAPSW52YWxpZERlYWRsaW5lAAAAAAIAAAAAAAAADEludmFsaWRVbml0cwAAAAMAAAAAAAAADU9yZGVyTm90Rm91bmQAAAAAAAAEAAAAAAAAAAtPcmRlckNsb3NlZAAAAAAFAAAAAAAAAA5BbHJlYWR5U2V0dGxlZAAAAAAABgAAAAAAAAAQQWxyZWFkeUNvbW1pdHRlZAAAAAcAAAAAAAAADE5vdE9yZ2FuaXplcgAAAAgAAAAAAAAAEkRlYWRsaW5lTm90UmVhY2hlZAAAAAAACQ==",
        "AAAAAQAAAAAAAAAAAAAABU9yZGVyAAAAAAAADgAAAAAAAAAIZGVhZGxpbmUAAAAGAAAAAAAAAAtkaXN0cmlidXRvcgAAAAATAAAAAAAAAAlvcmdhbml6ZXIAAAAAAAATAAAAAAAAAAxwYXJ0aWNpcGFudHMAAAPqAAAAEwAAAAAAAAAHcHJvZHVjdAAAAAAQAAAAAAAAAAVzdGF0ZQAAAAAAB9AAAAAKT3JkZXJTdGF0ZQAAAAAAAAAAAAl0aWVyMV9taW4AAAAAAAAEAAAAAAAAAAt0aWVyMV9wcmljZQAAAAALAAAAAAAAAAl0aWVyMl9taW4AAAAAAAAEAAAAAAAAAAt0aWVyMl9wcmljZQAAAAALAAAAAAAAAAl0aWVyM19taW4AAAAAAAAEAAAAAAAAAAt0aWVyM19wcmljZQAAAAALAAAAAAAAAAV0b2tlbgAAAAAAABMAAAAAAAAAC3RvdGFsX3VuaXRzAAAAAAQ=",
        "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAAAwAAAAEAAAAAAAAABU9yZGVyAAAAAAAAAQAAAAYAAAABAAAAAAAAAApDb21taXRtZW50AAAAAAACAAAABgAAABMAAAAAAAAAAAAAAAtOZXh0T3JkZXJJZAA=",
        "AAAAAAAAAIRKb2luIGFuIG9yZGVyOiBkZXBvc2l0IGB1bml0cyAqIHRpZXIxX3ByaWNlYCAodGhlIHdvcnN0LWNhc2UgcHJpY2UpLgpUaGUgZGlmZmVyZW5jZSB2cy4gdGhlIGZpbmFsIHRpZXIgcHJpY2UgaXMgcmVmdW5kZWQgYXQgY2xvc2luZy4AAAAGY29tbWl0AAAAAAADAAAAAAAAAAhvcmRlcl9pZAAAAAYAAAAAAAAAC3BhcnRpY2lwYW50AAAAABMAAAAAAAAABXVuaXRzAAAAAAAABAAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAQAAAAAAAAAAAAAACkNvbW1pdG1lbnQAAAAAAAIAAAAAAAAACWRlcG9zaXRlZAAAAAAAAAsAAAAAAAAABXVuaXRzAAAAAAAABA==",
        "AAAAAgAAAAAAAAAAAAAACk9yZGVyU3RhdGUAAAAAAAQAAAAAAAAAAAAAAARPcGVuAAAAAAAAAAAAAAAIRXhlY3V0ZWQAAAAAAAAAAAAAAAhSZWZ1bmRlZAAAAAAAAAAAAAAACUNhbmNlbGxlZAAAAA==",
        "AAAAAAAAAAAAAAAJZ2V0X29yZGVyAAAAAAAAAQAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAQAAA+gAAAfQAAAABU9yZGVyAAAA",
        "AAAAAAAAAQBDbG9zZSBhbiBvcmRlciBhZnRlciBpdHMgZGVhZGxpbmUuCgotIElmIHRoZSBwYXJ0aWNpcGFudCB0aHJlc2hvbGQgZm9yIHRpZXIgMSB3YXMgcmVhY2hlZCwgdGhlIGRpc3RyaWJ1dG9yIGlzCnBhaWQgYHRvdGFsX3VuaXRzICogZmluYWxfcHJpY2VgIGFuZCBldmVyeSBwYXJ0aWNpcGFudCBpcyByZWZ1bmRlZCB0aGUKZGlmZmVyZW5jZSB2cy4gdGllci0xIHByaWNlLgotIE90aGVyd2lzZSBldmVyeSBkZXBvc2l0IGlzIHJlZnVuZGVkIGluIGZ1bGwuAAAAC2Nsb3NlX29yZGVyAAAAAAEAAAAAAAAACG9yZGVyX2lkAAAABgAAAAEAAAPpAAAH0AAAAApPcmRlclN0YXRlAAAAAAAD",
        "AAAAAAAAAEtPcmdhbml6ZXIgY2FuY2VscyBhbiBvcGVuIG9yZGVyIGJlZm9yZSBpdHMgZGVhZGxpbmU7IGFsbCBkZXBvc2l0cyByZWZ1bmRlZC4AAAAADGNhbmNlbF9vcmRlcgAAAAEAAAAAAAAACG9yZGVyX2lkAAAABgAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAAAAATJDcmVhdGUgYSBwb29sZWQgcHVyY2hhc2Ugb3JkZXIuCgpQcmljZXMgYXJlIHBlci11bml0IGFtb3VudHMgaW4gdGhlIHRva2VuJ3Mgc21hbGxlc3QgdW5pdCwgb3JkZXJlZCBmcm9tIHRoZQpoaWdoZXN0IHByaWNlICh0aWVyIDEsIG1pbmltdW0gcmVhY2hlZCkgdG8gdGhlIGxvd2VzdCAodGllciAzKS4gUGFydGljaXBhbnRzCmRlcG9zaXQgYXQgdGhlIHRpZXItMSBwcmljZTsgYXQgY2xvc2luZywgdGhlIGFjaGlldmVkIHRpZXIgcHJpY2UgaXMgYXBwbGllZAphbmQgdGhlIGRpZmZlcmVuY2UgaXMgYXV0b21hdGljYWxseSByZWZ1bmRlZC4AAAAAAAxjcmVhdGVfb3JkZXIAAAALAAAAAAAAAAlvcmdhbml6ZXIAAAAAAAATAAAAAAAAAAtkaXN0cmlidXRvcgAAAAATAAAAAAAAAAV0b2tlbgAAAAAAABMAAAAAAAAAB3Byb2R1Y3QAAAAAEAAAAAAAAAAIZGVhZGxpbmUAAAAGAAAAAAAAAAl0aWVyMV9taW4AAAAAAAAEAAAAAAAAAAt0aWVyMV9wcmljZQAAAAALAAAAAAAAAAl0aWVyMl9taW4AAAAAAAAEAAAAAAAAAAt0aWVyMl9wcmljZQAAAAALAAAAAAAAAAl0aWVyM19taW4AAAAAAAAEAAAAAAAAAAt0aWVyM19wcmljZQAAAAALAAAAAQAAA+kAAAAGAAAAAw==",
        "AAAAAAAAAEJQcmljZSB0aGF0IHdvdWxkIGFwcGx5IHdpdGggdGhlIGN1cnJlbnQgcGFydGljaXBhbnQgY291bnQsIGlmIGFueS4AAAAAAA1jdXJyZW50X3ByaWNlAAAAAAAAAQAAAAAAAAAIb3JkZXJfaWQAAAAGAAAAAQAAA+gAAAAL",
        "AAAAAAAAAAAAAAAOZ2V0X2NvbW1pdG1lbnQAAAAAAAIAAAAAAAAACG9yZGVyX2lkAAAABgAAAAAAAAALcGFydGljaXBhbnQAAAAAEwAAAAEAAAPoAAAH0AAAAApDb21taXRtZW50AAA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    commit: this.txFromJSON<Result<void>>,
        get_order: this.txFromJSON<Option<Order>>,
        close_order: this.txFromJSON<Result<OrderState>>,
        cancel_order: this.txFromJSON<Result<void>>,
        create_order: this.txFromJSON<Result<u64>>,
        current_price: this.txFromJSON<Option<i128>>,
        get_commitment: this.txFromJSON<Option<Commitment>>
  }
}