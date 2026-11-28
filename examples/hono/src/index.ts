import { betterAuth } from "better-auth";
import { solanaPayments } from "better-auth-solana-payments";
import { Hono } from "hono";
import { createReadOnlySolanaPayments } from "solana-payments";

type Bindings = {
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  SOLANA_RPC_URL: string;
  SOLANA_MINT: string;
  SOLANA_DECIMALS?: string;
  SOLANA_RECIPIENT: string;
};

const data: Record<string, unknown[]> = {
  user: [],
  session: [],
  account: [],
  verification: [],
  solanaPayment: [],
};

async function createAuth(env: Bindings, origin: string) {
  const { BETTER_AUTH_SECRET, SOLANA_RPC_URL, SOLANA_MINT, SOLANA_RECIPIENT } = env;
  if (!BETTER_AUTH_SECRET || !SOLANA_RPC_URL || !SOLANA_MINT || !SOLANA_RECIPIENT) {
    throw new Error("Configure the Worker's Better Auth secret, Solana RPC, mint and recipient.");
  }
  // Initialize the adapter through the same dynamic import used by Better Auth's Worker bundle.
  const { memoryAdapter } = await import("better-auth/adapters/memory");
  const client = createReadOnlySolanaPayments({
    rpcUrl: SOLANA_RPC_URL,
    token: { mint: SOLANA_MINT, decimals: Number(env.SOLANA_DECIMALS ?? "6") },
    commitment: "confirmed",
  });
  return betterAuth({
    baseURL: env.BETTER_AUTH_URL || origin,
    secret: BETTER_AUTH_SECRET,
    database: memoryAdapter(data),
    emailAndPassword: { enabled: true },
    plugins: [solanaPayments({ client, recipient: SOLANA_RECIPIENT })],
  });
}

const app = new Hono<{ Bindings: Bindings }>();

app.get("/", (c) => c.json({ service: "better-auth-solana-payments", auth: "/api/auth/ok" }));
app.get("/health", (c) => c.json({ ok: true }));
app.on(["GET", "POST"], "/api/auth/*", async (c) => {
  const auth = await createAuth(c.env, new URL(c.req.url).origin);
  return auth.handler(c.req.raw);
});

export default app;
