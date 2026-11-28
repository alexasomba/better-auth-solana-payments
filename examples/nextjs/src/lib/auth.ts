import { betterAuth } from "better-auth";
import { solanaPayments } from "better-auth-solana-payments";
import { createReadOnlySolanaPayments } from "solana-payments";

const data: Record<string, unknown[]> = {
  user: [],
  session: [],
  account: [],
  verification: [],
  solanaPayment: [],
};

async function createAuth() {
  const { BETTER_AUTH_SECRET, BETTER_AUTH_URL, SOLANA_RPC_URL, SOLANA_MINT, SOLANA_RECIPIENT } =
    process.env;
  if (!BETTER_AUTH_SECRET || !SOLANA_RPC_URL || !SOLANA_MINT || !SOLANA_RECIPIENT) {
    throw new Error(
      "Configure the Better Auth secret, Solana RPC, mint and recipient in .env.local.",
    );
  }

  const { memoryAdapter } = await import("better-auth/adapters/memory");
  const client = createReadOnlySolanaPayments({
    rpcUrl: SOLANA_RPC_URL,
    token: { mint: SOLANA_MINT, decimals: Number(process.env.SOLANA_DECIMALS ?? "6") },
    commitment: "confirmed",
  });

  return betterAuth({
    baseURL: BETTER_AUTH_URL,
    secret: BETTER_AUTH_SECRET,
    database: memoryAdapter(data),
    emailAndPassword: { enabled: true },
    plugins: [solanaPayments({ client, recipient: SOLANA_RECIPIENT })],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
