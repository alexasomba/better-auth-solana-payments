# Hono + Better Auth + Solana Payments

A Cloudflare Workers API example with Better Auth and Solana Pay endpoints.

<!-- workspace-only:start -->

Run `vp pack` at the plugin repository root before starting the workspace example.
<!-- workspace-only:end -->

```sh
pnpm install
cp .dev.vars.example .dev.vars
pnpm dev
```

Set a generated Better Auth secret and a devnet mint and recipient that match the configured RPC. The Worker starts at <http://localhost:8787>.

- `GET /health` checks the Worker.
- `POST /api/auth/sign-up/email` accepts a name, email, and password. Save the returned session cookie.
- `POST /api/auth/solana-payments/create-payment` accepts the session cookie and an amount string such as `{"amount":"1"}`.
- `GET /api/auth/solana-payments/payment?reference=...` returns the authenticated owner's payment.
- `POST /api/auth/solana-payments/verify-payment` verifies a submitted transaction using its reference and optional signature.

Run `pnpm typecheck` and `pnpm build` for TypeScript and a Wrangler dry-run. Use a persistent database for deployments that retain payment records.
