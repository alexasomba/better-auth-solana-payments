[English](README.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md)

# Better Auth Solana Payments

Accept one-time Solana Pay payments for users or organizations with Better Auth. The server uses read-only RPC to verify transfers.

## Install

```sh
pnpm add better-auth better-auth-solana-payments solana-payments
```

Requires Node.js 22+, Better Auth `>=1.4.22 <2`, and `solana-payments` `^1.1.0`.

See the [API and compatibility policy](COMPATIBILITY.md).

## Configure Better Auth

Set `SOLANA_RPC_URL` and `SOLANA_RECIPIENT` on the server. This example uses the mainnet USDT mint. Choose a matching mint and RPC endpoint for your cluster.

```ts
import { betterAuth } from "better-auth";
import { solanaPayments } from "better-auth-solana-payments";
import { SOLANA_USDT, createReadOnlySolanaPayments } from "solana-payments";

const client = createReadOnlySolanaPayments({
  rpcUrl: process.env.SOLANA_RPC_URL!,
  token: SOLANA_USDT,
  commitment: "confirmed",
});

export const auth = betterAuth({
  plugins: [solanaPayments({ client, recipient: process.env.SOLANA_RECIPIENT! })],
});
```

Use a persistent Better Auth database adapter and mount your auth handler. Generate and apply the plugin schema before accepting payments. Existing installations that lack fulfillment fields should follow the [migration instructions](skills/solana-payment-verification/SKILL.md#existing-databases).

```ts
import { createAuthClient } from "better-auth/client";
import { solanaPaymentsClient } from "better-auth-solana-payments/client";

export const authClient = createAuthClient({ plugins: [solanaPaymentsClient()] });
```

## Take a payment

Create an intent from an authenticated session using a decimal string in token display units.

```ts
const { data, error } = await authClient.payment.create({ amount: "2.5" });
if (error || !data?.paymentUrl) {
  throw new Error(error?.message ?? "Could not create Solana payment");
}

const { reference, paymentUrl } = data;
```

Keep the reference with your server-owned order. Present the payment URL as a Solana Pay link or QR code. After the customer submits the transaction, call `authClient.payment.verify({ reference })` and include the wallet's signature if available. Use `authClient.payment.get({ reference })` to read the stored status.

Match the payment to the order on the server and make `onPaymentComplete` idempotent by reference. Grant access after the payment is `paid` and fulfillment is `completed`. For organization payments, enable Better Auth's organization plugin and set `organization.enabled` in the Solana plugin and include the same `organizationId` on each payment call. See the [setup](skills/better-auth-solana-payments-setup/SKILL.md) and [verification](skills/solana-payment-verification/SKILL.md) guides.

## Run the TanStack demo with Docker

With Docker Compose 2.24 or later, run `docker compose up --build` from the repository root and open [http://localhost:3000](http://localhost:3000). Set `DEMO_PORT` in your shell to use another host port.

The demo uses in-memory data. Restarting the container clears local accounts and demo billing records. To configure sandbox checkout, add the required values to the ignored root `.env.docker` file. Set `SOLANA_MINT`, `SOLANA_RECIPIENT`, and any RPC or token overrides for your devnet checkout. The container generates a local auth secret at startup when `BETTER_AUTH_SECRET` is unset.

Run `docker compose down` to stop the demo. See [Contributing](CONTRIBUTING.md) for issue reports, local checks, and release notes.

## Standalone starters

Scaffold a project with npm. TanStack Start is the default.

```sh
npm create better-auth-solana-payments@latest my-app
npm create better-auth-solana-payments@latest my-next-app -- --template nextjs
npm create better-auth-solana-payments@latest my-worker -- --template hono
```

Set the environment variables from the generated README, then run `pnpm install --frozen-lockfile` and `pnpm dev`.

Download the standalone TanStack starter from the next release. The archive includes the lockfile and environment template. Extract it, configure the sample environment file, then run `pnpm install --frozen-lockfile` and `pnpm dev`. [GitHub Releases](https://github.com/alexasomba/better-auth-solana-payments/releases)

From a repository checkout, export a starter with the released package or with a local tarball built by `vp pack` followed by `pnpm pack`.

```sh
pnpm starter:export tanstack /tmp/solana-starter
pnpm starter:export tanstack /tmp/solana-local --tarball /path/to/better-auth-solana-payments.tgz
```

## Demos and agent guides

The [TanStack Start](examples/tanstack/README.md) and [Next.js](examples/nextjs/README.md) demos walk through sign-in, wallet checkout, and transfer verification. The [Hono example](examples/hono/README.md) exposes the same payment API from a Worker.

### Solana Pay integration skills

- [Set up Solana Pay checkout and payment intents](skills/better-auth-solana-payments-setup/SKILL.md)
- [Verify Solana transactions and fulfill orders](skills/solana-payment-verification/SKILL.md)
- [Integrate Solana Pay in TanStack Start](skills/solana-tanstack-start/SKILL.md)
- [Integrate Solana Pay in Next.js App Router](skills/solana-nextjs/SKILL.md)
- [Integrate Solana Pay in Hono and Cloudflare Workers](skills/solana-hono/SKILL.md)

The npm package includes these skills. With pnpm 12.11 or later, run `pnpm approve` after installing the package to review and approve its skills. Use TanStack Intent to list and load them from your project.

```sh
pnpm dlx @tanstack/intent list
pnpm dlx @tanstack/intent load better-auth-solana-payments#better-auth-solana-payments-setup
```
