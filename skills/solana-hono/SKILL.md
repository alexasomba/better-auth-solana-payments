---
name: solana-hono
description: >-
  Integrate Solana Pay with Better Auth in a Hono Cloudflare Worker. Use for authenticated payment intent endpoints, devnet RPC bindings, and server-side transfer verification.
license: MIT
metadata:
  library: better-auth-solana-payments
  library_version: "0.5.1" # x-release-please-version
  purpose: Mount Better Auth and Solana Pay in Hono and validate its authenticated payment API.
---

# Solana Pay in Hono with Better Auth

1. For a new Worker, run `npm create better-auth-solana-payments@latest my-worker -- --template hono`. Follow the generated README. In an existing app, configure the server plugin using the [Solana Pay setup skill](../better-auth-solana-payments-setup/SKILL.md).
2. Copy `.dev.vars.example` to `.dev.vars` for Wrangler. Read `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SOLANA_RPC_URL`, `SOLANA_MINT`, `SOLANA_DECIMALS`, and `SOLANA_RECIPIENT` from server bindings. Use the recipient wallet address and match the RPC cluster, mint, and mint precision. Replace the in-memory demo adapter with a persistent database and apply the schema before accepting payments.
3. Mount `app.all("/api/auth/*", ...)` in a typed Hono app. Resolve the auth configuration using `c.env` and pass `c.req.raw` to `auth.handler`. Keep the public Better Auth URL aligned with the mounted Worker.
4. Check `GET /health`, then sign in through Better Auth and keep the session cookie. With that cookie, call `POST /api/auth/solana-payments/create-payment` with a decimal amount string and `GET /api/auth/solana-payments/payment?reference=...` to read the payment. After wallet submission, call `POST /api/auth/solana-payments/verify-payment` with the stored reference. Grant access after the verified payment matches the server-owned order and fulfillment is complete. See [verification and fulfillment](../solana-payment-verification/SKILL.md).
5. Run `pnpm typecheck` and `pnpm build` for TypeScript and a Wrangler dry run. Use `pnpm dev` to exercise the routes with local bindings and devnet.

[Hono starter](https://github.com/alexasomba/better-auth-solana-payments/tree/main/examples/hono) · [Better Auth Hono integration](https://better-auth.com/docs/integrations/hono)
