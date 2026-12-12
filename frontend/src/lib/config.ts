export const TESTNET_RPC = "https://soroban-testnet.stellar.org";
export const MAINNET_RPC = "https://soroban-mainnet.stellar.org";
export const NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";

// OFELTA pooled-buying contract deployed on Stellar testnet by zkoster-admin
// (the team identity). Deploy tx: https://stellar.expert/explorer/testnet/tx/ad20d0b67613cc0e78da5cef8c7987d8583b2b2a16bf9f7c264a632adf7496b6
export const OFELTA_CONTRACT_ID =
  import.meta.env.VITE_OFELTA_CONTRACT_ID ||
  "CA5FGHHQGDY6JAUVPKTQ3ETONAJU6YWMNQ7JF74GHDGFMXSKWUECIDDG";

// Testnet USDC (Circle issuer) and its Soroban asset contract (SAC).
export const USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
export const USDC_SAC_ID = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";

// Passkey Kit canonical testnet configuration (public values, pinned from the
// kit's demo .env.production: smart-wallet WASM hash + keyless relayer proxy).
export const WALLET_WASM_HASH =
  "97ce047884106b1c6c3bb40b8973cc48db1c4dad95c9e20462bf2c701daa764e";
export const RELAYER_PROXY_URL =
  "https://passkey-kit-relayer-proxy.sdf-ecosystem.workers.dev";

// Reflector USD oracle (public network, read-only price display).
export const REFLECTOR_USD_ORACLE =
  "CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN";

// Organizer/deployer identity (public key only, zkoster-admin) used as
// simulation/source account on testnet. Its secret key is never in this repo:
// it lives in the owner's wallet/CLI keystore and signs only organizer ops.
export const DEPLOYER_PUBKEY = "GATDWJ4KQSPP2SRREX6ZEXDW5ATVNEEEUZN6AX2LIWMEFZQXJF6BURTP";
export const DISTRIBUTOR_PUBKEY = "GAGFYNO73QSTBD5NBJ5DTJ3GSWGA255VZ4W5CJ2Q2WIEEC2MN6FVFB2T";

export const explorerTx = (hash: string) =>
  `https://stellar.expert/explorer/testnet/tx/${hash}`;
export const explorerContract = (id: string) =>
  `https://stellar.explorer/testnet/contract/${id}`.replace(
    "stellar.explorer",
    "stellar.expert",
  );
