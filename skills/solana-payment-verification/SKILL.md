---
name: solana-payment-verification
description: >-
  Verify Solana Pay transactions in Better Auth. Use for finalized transfers, wallet signatures, retryable verification, fulfillment callbacks, and schema upgrades.
license: MIT
metadata:
  library: better-auth-solana-payments
  library_version: "0.5.0" # x-release-please-version
  purpose: Confirm Solana transfers and make application fulfillment recoverable.
---

# Verify Solana Pay transactions and fulfill orders with Better Auth

Verify a Solana Pay transfer against the original payment intent before fulfilling the order. Handle pending transactions and retries without duplicating side effects.

1. After the wallet submits the transaction, call `authClient.payment.verify({ reference, signature })` using the original intent reference. The signature is optional and allows the SDK to check that candidate before scanning history. Include the intent's `organizationId` if it is organization-scoped. Use `payment.get({ reference })` with the same scope to read stored state without an RPC verification.
2. Use the configured mint, token program, recipient, reference, and expected amount to validate the transfer. The plugin requires `finalized` settlement before marking an intent paid. A transfer observed at `confirmed` remains pending. Keep the network and token configuration stable for outstanding intents.
3. On a transient RPC failure or while waiting for confirmation, retry verification with bounded backoff. A mismatch can mean the transfer is still unconfirmed or used a different asset or destination. Keep the payment pending and collect the signature, network, mint, and recipient for investigation.
4. In `onPaymentComplete`, match the payment against the server-owned order and make side effects idempotent by reference. A conditional database claim allows one active callback. Failed callbacks can be retried through verification, and a crashed claim can be recovered after five minutes. Grant application access only after the server has confirmed the order and completed fulfillment.

## Existing databases

Before upgrading a database that lacks fulfillment fields, add `fulfillmentStatus` (default `pending`), nullable `fulfillmentToken`, and nullable `fulfillmentClaimedAt` to `solanaPayment`. Backfill previously paid records to `completed` before enabling the upgraded handler. Use the [SQLite migration](https://github.com/alexasomba/better-auth-solana-payments/blob/main/migrations/0.2.0-sqlite.sql) for the default SQLite schema as appropriate, or generate the equivalent migration for your adapter and model names.

## Token compatibility and refunds

Standard SPL and basic Token-2022 transfers use the server's configured token program. Transfer-fee and transfer-hook mints require extension-aware verification. An RPC on one cluster cannot verify a transfer on another cluster, even if the wallet shows the same token symbol.

Refunds are separate, authorized transfers. Keep the original paid intent, track the reviewed mint, destination, amount, network, and refund signature in your application, and reconcile the refund before retrying a submission. The plugin uses read-only RPC and has no refund endpoint.

See [the verification routes](https://github.com/alexasomba/better-auth-solana-payments/blob/main/src/routes.ts) and [Solana's verification guide](https://solana.com/docs/payments/accept-payments/verification-tools).
