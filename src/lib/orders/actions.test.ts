import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMenteeAdminClient: vi.fn(),
  getUsdZarRate: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createMenteeAdminClient: mocks.createMenteeAdminClient,
}));
vi.mock("./fx", () => ({
  getUsdZarRate: mocks.getUsdZarRate,
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import { submitOrderAction, type CheckoutState } from "./actions";

const VALID_USDT = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const SOLANA_TX_HASH = "5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW";

const initialState: CheckoutState = { status: "idle" };

function validFormData(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  fd.set("paymentMethod", "bank_transfer");
  fd.set("customerName", "Test Buyer");
  fd.set("customerEmail", "Buyer@Example.com");
  fd.set("customerPhone", "+27 82 123 4567");
  fd.set("customerCountry", "South Africa");
  fd.set("customerAddress", "1 Main Road");
  fd.set("customerCity", "Cape Town");
  fd.set("customerState", "Western Cape");
  fd.set("customerZip", "8001");
  fd.set("notes", "");
  fd.set("txHash", "");
  fd.set("cartJson", JSON.stringify([{ slug: "introduction-to-technical-analysis", quantity: 1 }]));
  for (const [key, value] of Object.entries(overrides)) fd.set(key, value);
  return fd;
}

function addProof(fd: FormData, content: BlobPart, name = "proof.png", type = "image/png") {
  fd.set("proof", new File([content], name, { type }));
  return fd;
}

function setupAdminClient(options: {
  orderError?: { message: string } | null;
  itemsError?: { message: string } | null;
  uploadError?: { message: string } | null;
  proofError?: { message: string } | null;
} = {}) {
  const deleteEq = vi.fn(async () => ({ error: null }));
  const ordersDelete = vi.fn(() => ({ eq: deleteEq }));
  const ordersInsert = vi.fn((...args: unknown[]) => {
    void args;
    return {
      select: vi.fn(() => ({
        single: vi.fn(async () => ({
          data: options.orderError ? null : { id: "order-1" },
          error: options.orderError ?? null,
        })),
      })),
    };
  });
  const itemsInsert = vi.fn(async (...args: unknown[]) => {
    void args;
    return { error: options.itemsError ?? null };
  });
  const proofInsert = vi.fn(async (...args: unknown[]) => {
    void args;
    return { error: options.proofError ?? null };
  });
  const upload = vi.fn(async () => ({ error: options.uploadError ?? null }));
  const remove = vi.fn(async () => ({ error: null }));
  const from = vi.fn((table: string) => {
    if (table === "orders") return { insert: ordersInsert, delete: ordersDelete };
    if (table === "order_items") return { insert: itemsInsert };
    if (table === "order_proofs") return { insert: proofInsert };
    throw new Error(`unexpected table ${table}`);
  });
  const storageFrom = vi.fn(() => ({ upload, remove }));
  mocks.createMenteeAdminClient.mockReturnValue({ from, storage: { from: storageFrom } });
  return { from, ordersInsert, ordersDelete, deleteEq, itemsInsert, proofInsert, upload, storageFrom, remove };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", "");
  vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "");
  mocks.getUsdZarRate.mockResolvedValue({
    usdZar: 18.5,
    source: "test",
    fetchedAt: new Date().toISOString(),
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("submitOrderAction validation", () => {
  it("rejects missing customer details and invalid email", async () => {
    const missing = validFormData();
    missing.delete("customerName");
    await expect(submitOrderAction(initialState, missing)).resolves.toEqual({
      status: "error",
      message: "Fill all required customer details.",
    });

    await expect(
      submitOrderAction(initialState, validFormData({ customerEmail: "not-an-email" })),
    ).resolves.toEqual({ status: "error", message: "Enter a valid email." });
  });

  it("rejects invalid or empty carts", async () => {
    await expect(
      submitOrderAction(initialState, validFormData({ cartJson: "not-json" })),
    ).resolves.toEqual({ status: "error", message: "Cart data invalid." });

    await expect(
      submitOrderAction(initialState, validFormData({ cartJson: "[]" })),
    ).resolves.toEqual({ status: "error", message: "Cart is empty." });

    await expect(
      submitOrderAction(initialState, validFormData({ cartJson: JSON.stringify([{ slug: "missing", quantity: 1 }]) })),
    ).resolves.toEqual({ status: "error", message: "No valid products in cart." });
  });

  it("requires proof for bank transfer and validates proof type and size", async () => {
    await expect(submitOrderAction(initialState, validFormData())).resolves.toEqual({
      status: "error",
      message: "Upload proof of payment (image/PDF).",
    });

    const badType = addProof(validFormData(), "hello", "proof.txt", "text/plain");
    await expect(submitOrderAction(initialState, badType)).resolves.toEqual({
      status: "error",
      message: "Proof must be a PNG, JPEG, WebP, GIF or PDF file.",
    });

    const tooBig = addProof(validFormData(), new ArrayBuffer(8 * 1024 * 1024 + 1));
    await expect(submitOrderAction(initialState, tooBig)).resolves.toEqual({
      status: "error",
      message: "Proof file must be 8 MB or smaller.",
    });

    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });

  it("rejects crypto orders when wallet addresses are not configured", async () => {
    const usdt = validFormData({ paymentMethod: "crypto_usdt", txHash: "0xabc" });
    await expect(submitOrderAction(initialState, usdt)).resolves.toEqual({
      status: "error",
      message: "Crypto payments are not configured yet. Use bank transfer.",
    });

    const bnb = validFormData({ paymentMethod: "crypto_bnb", txHash: "0xdef" });
    await expect(submitOrderAction(initialState, bnb)).resolves.toEqual({
      status: "error",
      message: "Crypto payments are not configured yet. Use bank transfer.",
    });

    const usdtBnb = validFormData({ paymentMethod: "crypto_usdt_bnb", txHash: "0xabc" });
    await expect(submitOrderAction(initialState, usdtBnb)).resolves.toEqual({
      status: "error",
      message: "Crypto payments are not configured yet. Use bank transfer.",
    });

    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
    expect(mocks.getUsdZarRate).not.toHaveBeenCalled();
  });

  it("requires a transaction hash once the crypto wallet is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", VALID_USDT);
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "0xABCDEFabcdef1234567890ABCDEFabcdef123456");
    await expect(
      submitOrderAction(initialState, validFormData({ paymentMethod: "crypto_usdt" })),
    ).resolves.toEqual({
      status: "error",
      message: "Enter transaction hash/reference.",
    });
    await expect(
      submitOrderAction(initialState, validFormData({ paymentMethod: "crypto_usdt_bnb" })),
    ).resolves.toEqual({
      status: "error",
      message: "Enter transaction hash/reference.",
    });
    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });

  it("rejects bank transfer when the USD/ZAR rate is unavailable", async () => {
    mocks.getUsdZarRate.mockResolvedValue(null);
    const fd = addProof(validFormData(), "fake-image");
    await expect(submitOrderAction(initialState, fd)).resolves.toEqual({
      status: "error",
      message: "Could not fetch USD/ZAR rate. Try again.",
    });
    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });
});

describe("submitOrderAction persistence", () => {
  it("creates order, items, proof upload and proof record for bank transfer", async () => {
    const admin = setupAdminClient();
    const fd = addProof(validFormData({ customerEmail: "Buyer@Example.com" }), "fake-image");

    const state = await submitOrderAction(initialState, fd);
    expect(state.status).toBe("success");
    expect(state.orderRef).toMatch(/^NZV-/);

    const order = (admin.ordersInsert.mock.calls[0]?.[0] ?? {}) as Record<string, unknown>;
    expect(order).toMatchObject({
      status: "pending_verification",
      payment_method: "bank_transfer",
      currency: "USD",
      subtotal_usd: 100,
      exchange_rate_usd_zar: 18.5,
      total_zar: 1850,
      customer_email: "buyer@example.com",
      tx_hash: null,
      crypto_asset: null,
    });
    expect(order.order_ref).toBe(state.orderRef);

    const items = (admin.itemsInsert.mock.calls[0]?.[0] ?? []) as Array<Record<string, unknown>>;
    expect(items).toEqual([
      expect.objectContaining({
        order_id: "order-1",
        product_slug: "introduction-to-technical-analysis",
        quantity: 1,
        unit_price_usd: 100,
        line_total_usd: 100,
      }),
    ]);

    expect(admin.storageFrom).toHaveBeenCalledWith("order-proofs");
    expect(admin.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^order-1\/\d+-proof\.png$/),
      expect.any(Buffer),
      { contentType: "image/png", upsert: false },
    );
    expect(admin.proofInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        order_id: "order-1",
        file_name: "proof.png",
        mime_type: "image/png",
        storage_path: expect.stringMatching(/^order-1\//),
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/orders");
  });

  it("deletes the order if saving order items fails", async () => {
    const admin = setupAdminClient({ itemsError: { message: "boom" } });
    const fd = addProof(validFormData(), "fake-image");
    await expect(submitOrderAction(initialState, fd)).resolves.toEqual({
      status: "error",
      message: "Could not save order items.",
    });
    expect(admin.ordersDelete).toHaveBeenCalled();
    expect(admin.deleteEq).toHaveBeenCalledWith("id", "order-1");
    expect(admin.upload).not.toHaveBeenCalled();
  });

  it("removes uploaded proof and order if proof metadata insert fails", async () => {
    const admin = setupAdminClient({ proofError: { message: "boom" } });
    const fd = addProof(validFormData(), "fake-image");
    await expect(submitOrderAction(initialState, fd)).resolves.toEqual({
      status: "error",
      message: "Could not save proof record.",
    });
    expect(admin.remove).toHaveBeenCalledWith([expect.stringMatching(/^order-1\//)]);
    expect(admin.ordersDelete).toHaveBeenCalled();
  });

  it("accepts a configured crypto order with a transaction hash and no proof", async () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", VALID_USDT);
    const admin = setupAdminClient();
    const state = await submitOrderAction(
      initialState,
      validFormData({ paymentMethod: "crypto_usdt", txHash: SOLANA_TX_HASH }),
    );
    expect(state.status).toBe("success");
    expect(mocks.getUsdZarRate).not.toHaveBeenCalled();
    const order = (admin.ordersInsert.mock.calls[0]?.[0] ?? {}) as Record<string, unknown>;
    expect(order).toMatchObject({
      payment_method: "crypto_usdt",
      crypto_asset: "USDT",
      crypto_network: "Solana",
      tx_hash: SOLANA_TX_HASH,
      exchange_rate_usd_zar: null,
      total_zar: null,
    });
    expect(admin.storageFrom).not.toHaveBeenCalled();
  });

  it("accepts a configured USDT BNB BEP-20 order using the BNB wallet", async () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", "");
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "0xABCDEFabcdef1234567890ABCDEFabcdef123456");
    const admin = setupAdminClient();
    const txHash = "0xusdtbep20transactionhash";
    const state = await submitOrderAction(
      initialState,
      validFormData({ paymentMethod: "crypto_usdt_bnb", txHash }),
    );
    expect(state.status).toBe("success");
    expect(mocks.getUsdZarRate).not.toHaveBeenCalled();
    const order = (admin.ordersInsert.mock.calls[0]?.[0] ?? {}) as Record<string, unknown>;
    expect(order).toMatchObject({
      payment_method: "crypto_usdt_bnb",
      crypto_asset: "USDT",
      crypto_network: "BNB Chain",
      tx_hash: txHash,
      exchange_rate_usd_zar: null,
      total_zar: null,
    });
    expect(admin.storageFrom).not.toHaveBeenCalled();
  });
});
