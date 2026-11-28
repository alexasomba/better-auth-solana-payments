---
name: solana-nextjs
description: >-
  Integrate Solana Pay checkout with Better Auth in Next.js App Router. Use for auth route handlers, wallet links, devnet payment intents, and server-side transfer verification.
license: MIT
metadata:
  library: better-auth-solana-payments
  library_version: "0.5.0" # x-release-please-version
  purpose: Mount Better Auth and Solana Pay in Next.js and verify wallet checkout.
---

# Solana Pay in Next.js with Better Auth

1. For a new app, run `npm create better-auth-solana-payments@latest my-app -- --template nextjs`. Follow the generated README. In an existing app, add the server and client plugins using the [Solana Pay setup skill](../better-auth-solana-payments-setup/SKILL.md).
2. Copy `.env.example` to `.env.local`. Use a generated `BETTER_AUTH_SECRET` and set `BETTER_AUTH_URL` to the app origin. Set `SOLANA_RPC_URL`, `SOLANA_MINT`, `SOLANA_DECIMALS`, and `SOLANA_RECIPIENT` on the server. Use the recipient wallet address and match the RPC cluster, mint, and mint precision. Use a devnet mint during local testing.
3. Export `GET` and `POST` from `app/api/auth/[...all]/route.ts`. The starter uses a shared handler that awaits `getAuth()` and forwards the original request to `auth.handler(request)`. Keep the RPC client in the server auth module. Before accepting payments, replace the demo's in-memory adapter with persistent storage and apply the plugin schema.
4. Register `solanaPaymentsClient()` from `better-auth-solana-payments/client` in the browser. From a signed-in session, use `payment.create({ amount })` with a decimal string, open `paymentUrl` in the wallet, and verify the stored reference with `payment.verify({ reference })`. Match the verified payment to the server-owned order and grant access after payment and fulfillment complete. See [verification and fulfillment](../solana-payment-verification/SKILL.md).
5. Run `pnpm typecheck` and `pnpm build`. Check email sign-in, intent creation, and wallet verification on devnet. Use `pnpm preview` to check the OpenNext Worker runtime if targeting Cloudflare.

[Next.js starter](https://github.com/alexasomba/better-auth-solana-payments/tree/main/examples/nextjs) · [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
