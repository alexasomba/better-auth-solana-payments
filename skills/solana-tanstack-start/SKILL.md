---
name: solana-tanstack-start
description: >-
  Integrate Solana Pay checkout with Better Auth in TanStack Start. Use for the auth catch-all route, server-function cookies, Solana Pay wallet links, and devnet transfer verification.
license: MIT
metadata:
  library: better-auth-solana-payments
  library_version: "0.5.0" # x-release-please-version
  purpose: Mount Better Auth and Solana Pay in TanStack Start and verify one-time SPL-token payments.
---

# Solana Pay in TanStack Start with Better Auth

1. For a new app, run `npm create better-auth-solana-payments@latest my-app` and follow the generated README. In an existing app, configure `solanaPayments()` in the server auth module using the [Solana Pay setup skill](../better-auth-solana-payments-setup/SKILL.md).
2. Mount `auth.handler(request)` on both `GET` and `POST` in `src/routes/api/auth/$.ts`. Put `tanstackStartCookies()` from `better-auth/tanstack-start` last in the Better Auth plugin array when calling server APIs that set session cookies from Start server functions.
3. Copy `.env.example` to `.env` for the starter. Set a generated `BETTER_AUTH_SECRET` and point `BETTER_AUTH_URL` at the app origin. Keep the RPC configuration, token mint, token decimals, and recipient wallet address on the server. Use a mint on the RPC's cluster and a devnet wallet funded with that token for the demo. Replace the in-memory adapter with persistent storage and apply the plugin schema before accepting payments.
4. Register `solanaPaymentsClient()` from `better-auth-solana-payments/client` in the `better-auth/react` client. In an authenticated session, call `authClient.payment.create({ amount })` with a display-unit decimal string and open the server-generated `paymentUrl` in the wallet. Use `payment.get({ reference })` for owner-scoped history and `payment.verify({ reference })` after the wallet submits the transfer. Match the verified payment to the server-owned order and grant access after payment and fulfillment complete. [Verification and fulfillment](../solana-payment-verification/SKILL.md)
5. Run `pnpm typecheck`, `pnpm test`, and `pnpm build`. After setting devnet configuration, `pnpm test:devnet` checks the RPC and generates a payment request. Use the signed-in browser and wallet flow to check a real devnet transfer.

[TanStack Start starter](https://github.com/alexasomba/better-auth-solana-payments/tree/main/examples/tanstack) · [Better Auth TanStack Start integration](https://better-auth.com/docs/integrations/tanstack)
