[English](README.md) · [Español](README.es-ES.md) · [Français](README.fr-FR.md)

# Better Auth Solana Payments

Acepta pagos únicos con Solana Pay para usuarios u organizaciones de Better Auth. El servidor verifica las transferencias mediante RPC de solo lectura.

## Instalación

```sh
pnpm add better-auth better-auth-solana-payments solana-payments
```

Requiere Node.js 22+, Better Auth `>=1.4.22 <2` y `solana-payments` `^1.1.0`.

## Configurar Better Auth

Define `SOLANA_RPC_URL` y `SOLANA_RECIPIENT` en el servidor. El ejemplo usa el mint de USDT de mainnet. Elige un mint y una URL RPC de la misma red.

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

Usa un adaptador persistente, monta el controlador de Better Auth y aplica el esquema del plugin antes de aceptar pagos. Si tu instalación carece de los campos de entrega, sigue la [guía de migración](skills/solana-payment-verification/SKILL.md#existing-databases).

```ts
import { createAuthClient } from "better-auth/client";
import { solanaPaymentsClient } from "better-auth-solana-payments/client";

export const authClient = createAuthClient({ plugins: [solanaPaymentsClient()] });
```

## Cobrar un pago

Crea una intención desde una sesión autenticada con una cadena decimal en las unidades de visualización del token.

```ts
const { data, error } = await authClient.payment.create({ amount: "2.5" });
if (error || !data?.paymentUrl) {
  throw new Error(error?.message ?? "Could not create Solana payment");
}

const { reference, paymentUrl } = data;
```

Guarda la referencia con el pedido del servidor. Presenta la URL como enlace de Solana Pay o código QR. Tras el envío desde la cartera, llama a `authClient.payment.verify({ reference })` e incluye la firma si está disponible. Usa `authClient.payment.get({ reference })` para leer el estado almacenado.

Comprueba el pago contra el pedido en el servidor y haz que `onPaymentComplete` sea idempotente por referencia. Concede acceso cuando el pago esté `paid` y la entrega `completed`. Para pagos de organización, activa el plugin de organización de Better Auth y configura `organization.enabled` en el plugin de Solana e incluye el mismo `organizationId` en cada llamada. [Configuración](skills/better-auth-solana-payments-setup/SKILL.md) · [Verificación y entrega](skills/solana-payment-verification/SKILL.md)

## Proyectos independientes

Crea un proyecto con npm. TanStack Start es la opción predeterminada.

```sh
npm create better-auth-solana-payments@latest my-app
npm create better-auth-solana-payments@latest my-next-app -- --template nextjs
npm create better-auth-solana-payments@latest my-worker -- --template hono
```

Configura el entorno según el README generado y ejecuta `pnpm install --frozen-lockfile` y `pnpm dev`.

Descarga el proyecto independiente de TanStack en la próxima versión. El archivo incluye el lockfile y una plantilla de entorno. Extráelo, configura el entorno y ejecuta `pnpm install --frozen-lockfile` y `pnpm dev`. [GitHub Releases](https://github.com/alexasomba/better-auth-solana-payments/releases)

Desde el repositorio, exporta la demo con el paquete publicado o con un tarball local generado mediante `vp pack` y `pnpm pack`.

```sh
pnpm starter:export tanstack /tmp/solana-starter
pnpm starter:export tanstack /tmp/solana-local --tarball /path/to/better-auth-solana-payments.tgz
```

## Demo y habilidades para agentes

Consulta las guías de integración para agentes en inglés de [TanStack Start](skills/solana-tanstack-start/SKILL.md), [Next.js App Router](skills/solana-nextjs/SKILL.md) y [Hono en Cloudflare Workers](skills/solana-hono/SKILL.md).

[TanStack Start](examples/tanstack/README.md) y [Next.js](examples/nextjs/README.md) muestran inicio de sesión, pago con cartera y verificación. [Hono](examples/hono/README.md) ofrece la API de pagos en un Worker.

El paquete npm incluye [habilidades para agentes](skills). Con pnpm 12.11 o posterior, ejecuta `pnpm approve` tras instalarlo y aprueba sus habilidades cuando se te solicite. TanStack Intent puede localizar y cargar los mismos archivos.

```sh
pnpm dlx @tanstack/intent list
pnpm dlx @tanstack/intent load better-auth-solana-payments#better-auth-solana-payments-setup
```
