[English](README.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md)

# Better Auth Solana Payments

Acceptez les paiements ponctuels via Solana Pay pour les utilisateurs ou les organisations Better Auth. Le serveur vérifie les transferts par RPC en lecture seule.

## Installation

```sh
pnpm add better-auth better-auth-solana-payments solana-payments
```

Utilisez Node.js 22+, Better Auth `>=1.4.22 <2` et `solana-payments` `^1.1.0`.

## Configurer Better Auth

Définissez `SOLANA_RPC_URL` et `SOLANA_RECIPIENT` côté serveur. Cet exemple utilise le mint USDT du réseau principal. Choisissez un mint et une URL RPC sur le même réseau.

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

Utilisez un adaptateur persistant, montez le gestionnaire Better Auth et appliquez le schéma du plugin avant d’accepter des paiements. Si les champs d’exécution manquent dans votre installation, suivez le [guide de migration](skills/solana-payment-verification/SKILL.md#existing-databases).

```ts
import { createAuthClient } from "better-auth/client";
import { solanaPaymentsClient } from "better-auth-solana-payments/client";

export const authClient = createAuthClient({ plugins: [solanaPaymentsClient()] });
```

## Encaisser un paiement

Créez une intention dans une session authentifiée. Transmettez le montant décimal sous forme de chaîne dans l’unité d’affichage du jeton.

```ts
const { data, error } = await authClient.payment.create({ amount: "2.5" });
if (error || !data?.paymentUrl) {
  throw new Error(error?.message ?? "Could not create Solana payment");
}

const { reference, paymentUrl } = data;
```

Conservez la référence avec la commande côté serveur. Présentez l’URL sous forme de lien Solana Pay ou de code QR. Après l’envoi depuis le portefeuille, appelez `authClient.payment.verify({ reference })` et joignez la signature si elle est disponible. Utilisez `authClient.payment.get({ reference })` pour lire l’état enregistré.

Rapprochez le paiement de la commande côté serveur et rendez `onPaymentComplete` idempotent par référence. Accordez l’accès lorsque le paiement est `paid` et son exécution `completed`. Pour les paiements d’organisation, activez le plugin d’organisation de Better Auth et configurez `organization.enabled` dans le plugin Solana et fournissez le même `organizationId` à chaque appel. [Configuration](skills/better-auth-solana-payments-setup/SKILL.md) · [Vérification et exécution](skills/solana-payment-verification/SKILL.md)

## Starters autonomes

Créez un projet avec npm. TanStack Start est le choix par défaut.

```sh
npm create better-auth-solana-payments@latest my-app
npm create better-auth-solana-payments@latest my-next-app -- --template nextjs
npm create better-auth-solana-payments@latest my-worker -- --template hono
```

Configurez l’environnement selon le README généré, puis exécutez `pnpm install --frozen-lockfile` et `pnpm dev`.

Téléchargez le starter TanStack autonome dans la prochaine version. L’archive contient le fichier de verrouillage et un modèle d’environnement. Extrayez-la, configurez l’environnement, puis exécutez `pnpm install --frozen-lockfile` et `pnpm dev`. [GitHub Releases](https://github.com/alexasomba/better-auth-solana-payments/releases)

Depuis le dépôt, exportez la démo avec le paquet publié ou une archive locale créée via `vp pack` puis `pnpm pack`.

```sh
pnpm starter:export tanstack /tmp/solana-starter
pnpm starter:export tanstack /tmp/solana-local --tarball /path/to/better-auth-solana-payments.tgz
```

## Démo et compétences pour agents

Consultez les guides d’intégration pour les agents en anglais de [TanStack Start](skills/solana-tanstack-start/SKILL.md), de [Next.js App Router](skills/solana-nextjs/SKILL.md) et de [Hono sur Cloudflare Workers](skills/solana-hono/SKILL.md).

[TanStack Start](examples/tanstack/README.md) et [Next.js](examples/nextjs/README.md) présentent la connexion, le paiement par portefeuille et la vérification. [Hono](examples/hono/README.md) expose l’API de paiements dans un Worker.

Le paquet npm inclut des [compétences pour agents](skills). Avec pnpm 12.11 ou une version ultérieure, exécutez `pnpm approve` après l’installation et approuvez les compétences proposées. TanStack Intent peut répertorier et charger les mêmes fichiers.

```sh
pnpm dlx @tanstack/intent list
pnpm dlx @tanstack/intent load better-auth-solana-payments#better-auth-solana-payments-setup
```
