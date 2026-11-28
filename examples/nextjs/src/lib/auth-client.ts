import { createAuthClient } from "better-auth/react";
import { solanaPaymentsClient } from "better-auth-solana-payments/client";

export const authClient = createAuthClient({ plugins: [solanaPaymentsClient()] });
