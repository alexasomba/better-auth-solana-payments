"use client";

import type { SolanaPaymentResponse } from "better-auth-solana-payments/client";
import { useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";

function message(error: unknown) {
  return error instanceof Error ? error.message : "Request failed. Please try again.";
}

function textField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

function SignIn() {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const credentials = {
      email: textField(fields, "email"),
      password: textField(fields, "password"),
    };
    setBusy(true);
    setError("");
    try {
      const result = register
        ? await authClient.signUp.email({ ...credentials, name: textField(fields, "name") })
        : await authClient.signIn.email(credentials);
      if (result.error) setError(result.error.message ?? "Authentication failed.");
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="card"
      method="post"
      onSubmit={(event) => void submit(event)}
      aria-labelledby="auth-title"
    >
      <h2 id="auth-title">{register ? "Create an account" : "Sign in"}</h2>
      <div className="form-grid">
        {register ? (
          <label htmlFor="name">
            Name
            <input id="name" name="name" autoComplete="name" required />
          </label>
        ) : null}
        <label htmlFor="email">
          Email
          <input id="email" name="email" type="email" autoComplete="email" required />
        </label>
        <label htmlFor="password">
          Password
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </label>
      </div>
      <div className="actions">
        <button type="submit" disabled={busy}>
          {register ? "Create account" : "Sign in"}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => {
            setRegister(!register);
            setError("");
          }}
        >
          {register ? "Use an existing account" : "Create an account"}
        </button>
      </div>
      <p role="status">{error}</p>
    </form>
  );
}

function PaymentForm() {
  const [payment, setPayment] = useState<SolanaPaymentResponse>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(
    request: () => Promise<{
      data: SolanaPaymentResponse | null;
      error?: { message?: string } | null;
    }>,
  ) {
    setBusy(true);
    setError("");
    try {
      const result = await request();
      if (result.error) setError(result.error.message ?? "Payment request failed.");
      if (result.data) setPayment(result.data);
    } catch (cause) {
      setError(message(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2 id="payment-title">One-time Solana payment</h2>
      <form
        method="post"
        aria-labelledby="payment-title"
        onSubmit={(event) => {
          event.preventDefault();
          const amount = textField(new FormData(event.currentTarget), "amount");
          void update(() => authClient.payment.create({ amount }));
        }}
      >
        <label htmlFor="amount">Token amount (display units)</label>
        <input
          id="amount"
          name="amount"
          type="text"
          inputMode="decimal"
          defaultValue="1"
          pattern="[0-9]+([.][0-9]+)?"
          required
        />
        <button type="submit" disabled={busy}>
          Create payment
        </button>
      </form>
      {payment ? (
        <div className="payment-details">
          <p>
            Reference <code>{payment.reference}</code>
          </p>
          <p>
            Amount {payment.amount} base units · {payment.status}
          </p>
          {payment.paymentUrl?.startsWith("solana:") ? (
            <a href={payment.paymentUrl}>Open in a Solana wallet</a>
          ) : null}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void update(() => authClient.payment.verify({ reference: payment.reference }))
            }
          >
            Verify transfer
          </button>
        </div>
      ) : null}
      <p role="status">{error}</p>
    </section>
  );
}

export default function Home() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <main className="page-shell">
      <header className="hero">
        <h1>Solana Payments</h1>
        <p className="lede">
          Create a payment intent, open it in a wallet, and verify the transfer on devnet.
        </p>
      </header>
      {isPending ? (
        <p role="status">Loading session…</p>
      ) : session?.user ? (
        <>
          <section className="card auth-card">
            <p>Signed in as {session.user.email}</p>
            <button type="button" className="secondary" onClick={() => void authClient.signOut()}>
              Sign out
            </button>
          </section>
          <PaymentForm key={session.user.id} />
        </>
      ) : (
        <SignIn />
      )}
    </main>
  );
}
