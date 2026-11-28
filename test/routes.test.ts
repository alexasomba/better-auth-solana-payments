import { describe, expect, it, vi } from "vite-plus/test";
import { formatTokenAmount, parseTokenAmount } from "solana-payments";

import { solanaPayments } from "../src/index.ts";

const RECIPIENT = "8VfCFVmXRBHtrMFxM41eNNFyqUhCGSzcKpM2gEuQ4pY1";
const MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY1eWAPYxe5hQkzX";

type Row = Record<string, unknown>;
type Where = { field: string; value: unknown; operator?: string }[];

function createAdapter(initial: Record<string, Row[]> = {}) {
  const tables = structuredClone(initial);
  const matches = (row: Row, where: Where = []) =>
    where.every(({ field, value, operator }) =>
      operator === "in" && Array.isArray(value) ? value.includes(row[field]) : row[field] === value,
    );
  return {
    tables,
    async create<T>({ model, data }: { model: string; data: Row }) {
      const row = { ...data, id: `${model}_${tables[model]?.length ?? 0}` };
      (tables[model] ??= []).push(row);
      return row as T;
    },
    async findOne<T>({ model, where }: { model: string; where: Where }) {
      return (tables[model]?.find((row) => matches(row, where)) as T | undefined) ?? null;
    },
    async update<T>({ model, update, where }: { model: string; update: Row; where: Where }) {
      const row = tables[model]?.find((candidate) => matches(candidate, where));
      return row ? (Object.assign(row, update) as T) : null;
    },
  };
}

function createClient(verification = {}, blockTime?: number) {
  return {
    transactions: {
      retrieve: vi.fn(async ({ signature }: { signature: string }) => ({
        signature,
        slot: 299123456n,
        confirmationStatus: "finalized",
        err: null,
        transaction: { blockTime },
      })),
    },
    payments: {
      createRequest: vi.fn(({ amount, recipient, reference }) => ({
        reference: reference ?? "generated-reference",
        recipient,
        mint: MINT,
        amount: parseTokenAmount(amount, 6),
        displayAmount: formatTokenAmount(parseTokenAmount(amount, 6), 6),
        decimals: 6,
        memo: `solana-usdt:${reference}`,
        createdAt: "2026-08-22T12:00:00.000Z",
      })),
      toSolanaPayUrl: vi.fn(
        (request) =>
          new URL(
            `solana:${request.recipient}?amount=12.34&spl-token=${MINT}&reference=${request.reference}`,
          ),
      ),
      verify: vi.fn(async (input) => ({
        found: true,
        confirmationStatus: "finalized",
        reference: input.reference,
        recipient: input.recipient,
        amount: parseTokenAmount(input.amount as string, 6),
        signature: "5XQqoA2BK2CAxyoLhYBU7dd1usTW1wMW3QDKMSmUeEwJ",
        slot: 299123456n,
        ...verification,
      })),
    },
  };
}

function createDecimalSemanticsClient(decimals = 6) {
  const verifyAmounts: string[] = [];
  return {
    verifyAmounts,
    client: {
      payments: {
        createRequest: vi.fn(({ amount, recipient, reference }) => ({
          reference: reference ?? "generated-reference",
          recipient,
          mint: MINT,
          amount: parseTokenAmount(amount, decimals),
          displayAmount: formatTokenAmount(parseTokenAmount(amount, decimals), decimals),
          decimals,
          memo: `solana-usdt:${reference}`,
          createdAt: "2026-08-22T12:00:00.000Z",
        })),
        toSolanaPayUrl: vi.fn(
          (request) =>
            new URL(
              `solana:${request.recipient}?amount=${request.displayAmount}&spl-token=${MINT}&reference=${request.reference}`,
            ),
        ),
        verify: vi.fn(async (input) => {
          verifyAmounts.push(input.amount as string);
          return {
            found: true,
            confirmationStatus: "finalized",
            reference: input.reference,
            recipient: input.recipient,
            amount: parseTokenAmount(input.amount as string, decimals),
            signature: "5XQqoA2BK2CAxyoLhYBU7dd1usTW1wMW3QDKMSmUeEwJ",
            slot: 299123456n,
          };
        }),
      },
    },
  };
}

function context(
  adapter: ReturnType<typeof createAdapter>,
  userId = "user-1",
  plugins: { id: string }[] = [],
) {
  return {
    context: {
      adapter,
      session: { user: { id: userId }, session: { id: `session-${userId}` } },
      options: { plugins },
    },
    headers: new Headers(),
  };
}

describe("Solana payment routes", () => {
  it("creates a configured-recipient payment and persists the SDK mint and exact base-unit amount", async () => {
    const adapter = createAdapter();
    const client = createClient();
    const plugin = solanaPayments({ client: client as never, recipient: RECIPIENT });

    const payment = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34", metadata: { orderId: "order-1" } },
    });

    expect(payment).toMatchObject({
      amount: "12340000",
      mint: MINT,
      recipient: RECIPIENT,
      status: "pending",
      paymentUrl: expect.stringContaining(`solana:${RECIPIENT}`),
    });
    expect(adapter.tables.solanaPayment).toHaveLength(1);
    expect(adapter.tables.solanaPayment?.[0]).toMatchObject({
      amount: "12340000",
      mint: MINT,
      recipient: RECIPIENT,
      metadata: JSON.stringify({ orderId: "order-1" }),
    });
  });

  it("converts the stored base-unit amount back to display units before SDK verification", async () => {
    const adapter = createAdapter();
    const { client, verifyAmounts } = createDecimalSemanticsClient();
    const plugin = solanaPayments({ client: client as never, recipient: RECIPIENT });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "2.5" },
    });

    expect(created.amount).toBe("2500000");

    const verified = await plugin.endpoints.verifyPayment({
      ...context(adapter),
      body: { reference: created.reference },
    });

    expect(verifyAmounts).toEqual(["2.5"]);
    expect(verified).toMatchObject({
      reference: created.reference,
      amount: "2500000",
      status: "paid",
    });
  });

  it("preserves zero-decimal token amounts during verification", async () => {
    const adapter = createAdapter();
    const { client, verifyAmounts } = createDecimalSemanticsClient(0);
    const plugin = solanaPayments({ client: client as never, recipient: RECIPIENT });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "42" },
    });

    const verified = await plugin.endpoints.verifyPayment({
      ...context(adapter),
      body: { reference: created.reference },
    });

    expect(created.amount).toBe("42");
    expect(verifyAmounts).toEqual(["42"]);
    expect(verified).toMatchObject({
      reference: created.reference,
      amount: "42",
      status: "paid",
    });
  });

  it("rejects a verifier result whose amount or recipient does not exactly match the stored intent", async () => {
    const adapter = createAdapter();
    const client = createClient({ amount: 1n, recipient: "wrong-recipient" });
    const plugin = solanaPayments({ client: client as never, recipient: RECIPIENT });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });

    await expect(
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
    ).rejects.toMatchObject({ body: { code: "PAYMENT_MISMATCH" } });
    expect(client.payments.verify).toHaveBeenCalledWith({
      reference: created.reference,
      recipient: RECIPIENT,
      amount: "12.34",
    });
  });

  it("passes an optional signature to the SDK verification fast path", async () => {
    const adapter = createAdapter();
    const client = createClient();
    const plugin = solanaPayments({ client: client as never, recipient: RECIPIENT });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });

    await plugin.endpoints.verifyPayment({
      ...context(adapter),
      body: {
        reference: created.reference,
        signature: "5XQqoA2BK2CAxyoLhYBU7dd1usTW1wMW3QDKMSmUeEwJ",
      },
    });

    expect(client.payments.verify).toHaveBeenCalledWith({
      reference: created.reference,
      signature: "5XQqoA2BK2CAxyoLhYBU7dd1usTW1wMW3QDKMSmUeEwJ",
      recipient: RECIPIENT,
      amount: "12.34",
    });
  });

  it("does not settle a second intent using a previously settled signature", async () => {
    const adapter = createAdapter();
    const callback = vi.fn();
    const plugin = solanaPayments({
      client: createClient() as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
    });
    for (const user of ["user-1", "user-2"]) {
      const ctx = context(adapter, user);
      const payment = await plugin.endpoints.createPayment({ ...ctx, body: { amount: "12.34" } });
      const verification = plugin.endpoints.verifyPayment({
        ...ctx,
        body: { reference: payment.reference },
      });
      if (user === "user-1") await expect(verification).resolves.toMatchObject({ status: "paid" });
      else await expect(verification).rejects.toMatchObject({ body: { code: "INVALID_PAYMENT" } });
    }
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("keeps confirmed payments pending until finality", async () => {
    const adapter = createAdapter();
    const callback = vi.fn();
    const plugin = solanaPayments({
      client: createClient({ confirmationStatus: "confirmed" }) as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
    });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });
    await expect(
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
    ).rejects.toMatchObject({ body: { code: "PAYMENT_PROVIDER_UNAVAILABLE" } });
    expect(callback).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    "recovers a timely finalized transfer after expiry (lookup=%s)",
    async (lookup) => {
      const now = new Date("2026-10-01T12:00:00Z").getTime();
      vi.useFakeTimers();
      try {
        vi.setSystemTime(now);
        const adapter = createAdapter();
        const callback = vi.fn();
        const plugin = solanaPayments({
          client: createClient({}, now / 1000 + 2) as never,
          recipient: RECIPIENT,
          paymentExpirationMs: 10_000,
          onPaymentComplete: callback,
        });
        const ctx = context(adapter);
        const created = await plugin.endpoints.createPayment({ ...ctx, body: { amount: "12.34" } });
        vi.setSystemTime(now + 20_000);
        if (lookup) {
          await expect(
            plugin.endpoints.getPayment({
              ...ctx,
              query: { reference: created.reference },
            }),
          ).resolves.toMatchObject({ status: "expired" });
        }
        for (const _ of [1, 2]) {
          await expect(
            plugin.endpoints.verifyPayment({
              ...ctx,
              body: { reference: created.reference },
            }),
          ).resolves.toMatchObject({ status: "paid" });
        }
        expect(callback).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it.each([undefined, -1, 11])(
    "rejects recovery for missing or out-of-window block time (%s)",
    async (offset) => {
      const now = new Date("2026-10-01T12:00:00Z").getTime();
      vi.useFakeTimers();
      try {
        vi.setSystemTime(now);
        const adapter = createAdapter();
        const callback = vi.fn();
        const plugin = solanaPayments({
          client: createClient({}, offset === undefined ? undefined : now / 1000 + offset) as never,
          recipient: RECIPIENT,
          paymentExpirationMs: 10_000,
          onPaymentComplete: callback,
        });
        const ctx = context(adapter);
        const created = await plugin.endpoints.createPayment({ ...ctx, body: { amount: "12.34" } });
        vi.setSystemTime(now + 20_000);
        await expect(
          plugin.endpoints.verifyPayment({
            ...ctx,
            body: { reference: created.reference },
          }),
        ).rejects.toMatchObject({ body: { code: "PAYMENT_EXPIRED" } });
        expect(callback).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("expires pending records, enforces ownership and invokes completion only for the first paid transition", async () => {
    const adapter = createAdapter();
    const callback = vi.fn();
    const plugin = solanaPayments({
      client: createClient() as never,
      recipient: RECIPIENT,
      paymentExpirationMs: 0,
      onPaymentComplete: callback,
    });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });

    await expect(
      plugin.endpoints.getPayment({
        ...context(adapter, "other-user"),
        query: { reference: created.reference },
      }),
    ).rejects.toMatchObject({ body: { code: "UNAUTHORIZED_PAYMENT" } });
    await expect(
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
    ).rejects.toMatchObject({ body: { code: "PAYMENT_EXPIRED" } });
    expect(callback).not.toHaveBeenCalled();
  });

  it("supports organization members and returns the stored paid result idempotently", async () => {
    const adapter = createAdapter({
      member: [{ id: "member-1", userId: "user-1", organizationId: "org-1" }],
    });
    const callback = vi.fn();
    const client = createClient();
    const plugin = solanaPayments({
      client: client as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
      organization: { enabled: true },
    });
    const orgContext = {
      context: {
        adapter,
        session: { user: { id: "user-1" }, session: { id: "session-user-1" } },
        options: { plugins: [{ id: "organization" }] },
      },
      headers: new Headers(),
    };
    const created = await plugin.endpoints.createPayment({
      ...orgContext,
      body: { amount: "12.34", organizationId: "org-1" },
    });
    const first = await plugin.endpoints.verifyPayment({
      ...orgContext,
      body: { reference: created.reference, organizationId: "org-1" },
    });
    const retry = await plugin.endpoints.verifyPayment({
      ...orgContext,
      body: { reference: created.reference, organizationId: "org-1" },
    });

    expect(first).toMatchObject({
      status: "paid",
      reference: created.reference,
      slot: "299123456",
    });
    expect(retry).toEqual(first);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(client.payments.verify).toHaveBeenCalledTimes(1);
  });

  it("maps missing organization plugin and membership during payment creation to unauthorized payment", async () => {
    const adapter = createAdapter();
    const plugin = solanaPayments({
      client: createClient() as never,
      recipient: RECIPIENT,
      organization: { enabled: true },
    });

    await expect(
      plugin.endpoints.createPayment({
        ...context(adapter),
        body: { amount: "12.34", organizationId: "org-1" },
      }),
    ).rejects.toMatchObject({ body: { code: "UNAUTHORIZED_PAYMENT" } });
    await expect(
      plugin.endpoints.createPayment({
        ...context(adapter, "user-1", [{ id: "organization" }]),
        body: { amount: "12.34", organizationId: "org-1" },
      }),
    ).rejects.toMatchObject({ body: { code: "UNAUTHORIZED_PAYMENT" } });
  });

  it("does not accept organization payments unless they are enabled in the plugin", async () => {
    const adapter = createAdapter({
      member: [{ id: "member-1", userId: "user-1", organizationId: "org-1" }],
    });
    const plugin = solanaPayments({ client: createClient() as never, recipient: RECIPIENT });
    const orgContext = {
      context: {
        adapter,
        session: { user: { id: "user-1" }, session: { id: "session-user-1" } },
        options: { plugins: [{ id: "organization" }] },
      },
      headers: new Headers(),
    };

    await expect(
      plugin.endpoints.createPayment({
        ...orgContext,
        body: { amount: "12.34", organizationId: "org-1" },
      }),
    ).rejects.toMatchObject({ body: { code: "UNAUTHORIZED_PAYMENT" } });
  });

  it("does not convert adapter create failures into unauthorized payment errors", async () => {
    const adapter = createAdapter();
    adapter.create = async () => {
      throw new Error("database unavailable");
    };
    const plugin = solanaPayments({ client: createClient() as never, recipient: RECIPIENT });

    const error = await plugin.endpoints
      .createPayment({ ...context(adapter), body: { amount: "12.34" } })
      .catch((error: unknown) => error);

    expect(error).toMatchObject({ message: "database unavailable" });
    expect(error).not.toHaveProperty("body");
  });

  it("calls completion once when concurrent verification races for the pending transition", async () => {
    const adapter = createAdapter();
    const callback = vi.fn();
    const plugin = solanaPayments({
      client: createClient() as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
    });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });

    await Promise.all([
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
    ]);

    expect(callback).toHaveBeenCalledTimes(1);
  });
  it("retries failed fulfillment after restart without verifying or charging again", async () => {
    const adapter = createAdapter();
    const client = createClient();
    const callback = vi
      .fn()
      .mockRejectedValueOnce(new Error("fulfillment unavailable"))
      .mockResolvedValue(undefined);
    const plugin = solanaPayments({
      client: client as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
    });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "12.34" },
    });
    await expect(
      plugin.endpoints.verifyPayment({
        ...context(adapter),
        body: { reference: created.reference },
      }),
    ).rejects.toThrow("fulfillment unavailable");
    const restarted = solanaPayments({
      client: client as never,
      recipient: RECIPIENT,
      onPaymentComplete: callback,
    });
    const paid = await restarted.endpoints.verifyPayment({
      ...context(adapter),
      body: { reference: created.reference },
    });
    expect(paid).toMatchObject({ status: "paid", fulfillmentStatus: "completed" });
    expect(callback).toHaveBeenCalledTimes(2);
    expect(client.payments.verify).toHaveBeenCalledTimes(1);
  });
  it("creates a base58 reference that decodes to exactly 32 bytes", async () => {
    const adapter = createAdapter();
    const plugin = solanaPayments({ client: createClient() as never, recipient: RECIPIENT });
    const created = await plugin.endpoints.createPayment({
      ...context(adapter),
      body: { amount: "1" },
    });
    const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let value = 0n;
    for (const c of created.reference) {
      expect(alphabet.includes(c)).toBe(true);
      value = value * 58n + BigInt(alphabet.indexOf(c));
    }
    const bytes = value === 0n ? 0 : Math.ceil(value.toString(16).length / 2);
    expect(bytes + (created.reference.match(/^1*/)?.[0].length ?? 0)).toBe(32);
  });
});
