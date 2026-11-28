---
name: better-auth-solana-payments-setup
description: >-
  Set up one-time Solana Pay checkout with Better Auth. Use for server and browser plugin setup, RPC and token configuration, payment intents, and organization checkout.
license: MIT
metadata:
  library: better-auth-solana-payments
  library_version: "0.5.1" # x-release-please-version
  purpose: Configure a new Solana payment integration and create the first payment intent.
---

# Set up Solana Pay checkout with Better Auth

Create a Solana Pay wallet link or QR code from an authenticated Better Auth payment intent. Configure the Solana RPC, token mint, and recipient on the server.

1. Install `better-auth-solana-payments`, `better-auth`, and `solana-payments`. Use Node.js 22+, Better Auth `>=1.4.22 <2`, and the Solana SDK `^1.1.0`.
2. On the server, create a `createReadOnlySolanaPayments` client with your RPC URL, token, and commitment. The `SOLANA_USDT` preset uses the mainnet USDT mint. Configure a mint on the same cluster as the RPC endpoint and recipient. Set a dedicated RPC provider for production.
3. Register `solanaPayments({ client, recipient })` in `betterAuth`, use a persistent adapter, and mount the Better Auth handler. Generate and apply the plugin schema. Existing installations missing fulfillment fields need the [fulfillment migration](../solana-payment-verification/SKILL.md).
4. Register `solanaPaymentsClient()` from `better-auth-solana-payments/client`. Call `authClient.payment.create({ amount })` from an authenticated session. Use a decimal string in token display units. Keep the recipient and mint in server configuration.
5. Store the returned reference with the server-owned order, expected amount, currency or mint, and customer. Show the returned `paymentUrl` as a Solana Pay link or QR code. In checkout flows with fixed prices, enforce the application's price and ownership policy before fulfillment.
6. For organization payment intents, enable Better Auth's organization plugin and `solanaPayments({ organization: { enabled: true }, ... })`. Include the same `organizationId` on create, get, and verify. Apply any finer-grained purchasing permissions in your app.

Use the [TanStack Start demo](https://github.com/alexasomba/better-auth-solana-payments/tree/main/examples/tanstack) for a devnet wallet flow. It requires a devnet mint and recipient and uses an in-memory adapter. After checkout, follow [verification and fulfillment](../solana-payment-verification/SKILL.md).
