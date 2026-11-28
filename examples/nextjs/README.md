# Next.js + Better Auth + Solana Payments

An App Router example for email sign-in, creating a Solana payment intent, opening its wallet link, and verifying the transfer on devnet.

<!-- workspace-only:start -->

Run `vp pack` from the plugin repository root before starting the workspace example.
<!-- workspace-only:end -->

```sh
pnpm install
cp .env.example .env.local
pnpm dev
```

Set a generated Better Auth secret and enter an SPL token mint and recipient on the same Solana network as the configured RPC. Open <http://localhost:3000> and create an account to try the flow.

Run `pnpm typecheck` and `pnpm build` to validate. The OpenNext adapter is configured for Cloudflare Workers. Use `pnpm preview` to try it locally. The in-memory adapter is for local testing. Use a persistent database for a deployment that must retain accounts and payment records.
