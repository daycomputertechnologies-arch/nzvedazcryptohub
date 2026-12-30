import { describe, expect, it, vi } from "vitest";
import {
  parseMenteeCsv,
  normalizeMenteeRows,
  buildUpsertPlan,
  importMentees,
  runCli,
} from "./import-mentee-csv.mjs";

function mockSupabase(resultForBatch = () => ({ data: [], error: null })) {
  let batchIndex = 0;
  const upsert = vi.fn(async (rows) => {
    const result = resultForBatch(rows, batchIndex);
    batchIndex += 1;
    return result;
  });
  const from = vi.fn(() => ({ upsert }));
  return { supabase: { from }, from, upsert };
}

describe("parseMenteeCsv", () => {
  it("accepts email,name and email,full_name", () => {
    expect(parseMenteeCsv("email,name\nA@EXAMPLE.COM, Ada Lovelace\n")).toEqual([
      { email: "A@EXAMPLE.COM", fullName: "Ada Lovelace" },
    ]);
    expect(parseMenteeCsv("email,full_name\na@b.com,Ada\n")).toEqual([
      { email: "a@b.com", fullName: "Ada" },
    ]);
  });

  it("rejects both name headers as ambiguous", () => {
    expect(() => parseMenteeCsv("email,name,full_name\na@b.com,Ada,Ada\n")).toThrow(/ambiguous/i);
  });

  it("rejects extra or missing headers", () => {
    expect(() => parseMenteeCsv("email,name,role\na@b.com,Ada,mentee\n")).toThrow(/invalid headers/i);
    expect(() => parseMenteeCsv("name\na@b.com,Ada\n")).toThrow(/invalid headers/i);
    expect(parseMenteeCsv("email,name\n")).toEqual([]);
  });

  it("ignores blank trailing lines and rejects meaningful missing cells", () => {
    expect(parseMenteeCsv("email,name\na@b.com,Ada\n\n\n")).toEqual([
      { email: "a@b.com", fullName: "Ada" },
    ]);
    expect(() => parseMenteeCsv("email,name\na@b.com,\n")).toThrow(/missing email or name/i);
    expect(() => parseMenteeCsv("email,name\n,Ada\n")).toThrow(/missing email or name/i);
  });

  it("does not include row PII in CSV parser errors", () => {
    try {
      parseMenteeCsv("email,name\na@b.com,Ada,extra\n");
    } catch (error) {
      expect(String(error)).not.toContain("a@b.com");
      expect(String(error)).not.toContain("Ada");
    }
  });
});

describe("normalizeMenteeRows", () => {
  it("normalizes email and collapses name whitespace", () => {
    const result = normalizeMenteeRows([
      { email: "  A@EXAMPLE.COM ", fullName: "  Ada   Lovelace " },
    ]);
    expect(result).toEqual({
      rows: [{ email: "a@example.com", fullName: "Ada Lovelace" }],
      rejected: [],
    });
  });

  it("rejects invalid emails and names outside 2 through 100 characters", () => {
    const result = normalizeMenteeRows([
      { email: "bad", fullName: "Ada Lovelace" },
      { email: "a@example.com", fullName: "A" },
      { email: "b@example.com", fullName: "A".repeat(101) },
    ]);
    expect(result.rows).toEqual([]);
    expect(result.rejected).toHaveLength(3);
    expect(result.rejected[0]).toEqual({ reasons: ["invalid_email"] });
    expect(result.rejected[1]).toEqual({ reasons: ["invalid_name"] });
  });
});

describe("buildUpsertPlan", () => {
  it("dedupes identical rows and rejects conflicting names for the same email", () => {
    const ok = buildUpsertPlan([
      { email: "a@example.com", fullName: "Ada Lovelace" },
      { email: "a@example.com", fullName: "Ada Lovelace" },
    ]);
    expect(ok.duplicates).toBe(1);
    expect(ok.rows).toEqual([{ email: "a@example.com", full_name: "Ada Lovelace" }]);

    expect(() =>
      buildUpsertPlan([
        { email: "a@example.com", fullName: "Ada Lovelace" },
        { email: "a@example.com", fullName: "Ada Byron" },
      ]),
    ).toThrow(/conflict/i);
  });
});

describe("importMentees", () => {
  it("validates every row before any network call", async () => {
    const { supabase, from, upsert } = mockSupabase();
    await expect(
      importMentees({
        csvText: "email,name\na@example.com,Ada Lovelace\nbad,A\n",
        supabase,
        log: () => {},
      }),
    ).rejects.toThrow(/invalid rows: 1/i);
    expect(from).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });

  it("upserts only email and full_name with onConflict email and ignoreDuplicates", async () => {
    const { supabase, from, upsert } = mockSupabase(() => ({
      data: [{ email: "a@example.com" }],
      error: null,
    }));
    const logs = [];
    const result = await importMentees({
      csvText: "email,name\na@example.com,Ada Lovelace\n",
      supabase,
      log: (message) => logs.push(message),
    });
    expect(from).toHaveBeenCalledWith("mentee_allowlist");
    expect(upsert).toHaveBeenCalledWith(
      [{ email: "a@example.com", full_name: "Ada Lovelace" }],
      { onConflict: "email", ignoreDuplicates: true },
    );
    expect(result).toEqual({ inserted: 1, skipped: 0, duplicates: 0, rejected: 0 });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain("inserted=1");
  });

  it("counts existing/skipped rows without logging PII", async () => {
    const { supabase } = mockSupabase(() => ({ data: [{ email: "a@example.com" }], error: null }));
    const logs = [];
    const result = await importMentees({
      csvText:
        "email,name\na@example.com,Ada Lovelace\nb@example.com,Grace Hopper\n",
      supabase,
      log: (message) => logs.push(message),
    });
    expect(result).toEqual({ inserted: 1, skipped: 1, duplicates: 0, rejected: 0 });
    const output = logs.join(" ");
    expect(output).toContain("skipped=1");
    expect(output).not.toContain("a@example.com");
    expect(output).not.toContain("Ada Lovelace");
    expect(output).not.toContain("b@example.com");
    expect(output).not.toContain("Grace Hopper");
  });

  it("chunks writes into batches of at most 500 rows", async () => {
    const rows = Array.from({ length: 501 }, (_, index) => `user${index}@example.com,Person ${index}`);
    const { supabase, upsert } = mockSupabase((rowsBatch) => ({
      data: rowsBatch.map((row) => ({ email: row.email })),
      error: null,
    }));
    const result = await importMentees({
      csvText: `email,name\n${rows.join("\n")}\n`,
      supabase,
      log: () => {},
    });
    expect(upsert).toHaveBeenCalledTimes(2);
    expect(upsert.mock.calls[0][0]).toHaveLength(500);
    expect(upsert.mock.calls[1][0]).toHaveLength(1);
    expect(result.inserted).toBe(501);
  });

  it("rejects conflicting duplicate names before writes", async () => {
    const { supabase, from } = mockSupabase();
    await expect(
      importMentees({
        csvText: "email,name\na@example.com,Ada Lovelace\na@example.com,Ada Byron\n",
        supabase,
        log: () => {},
      }),
    ).rejects.toThrow(/conflicting names/i);
    expect(from).not.toHaveBeenCalled();
  });

  it("sanitizes Supabase errors and never logs them", async () => {
    const { supabase } = mockSupabase(() => ({
      data: null,
      error: { message: "duplicate key a@example.com Ada Lovelace" },
    }));
    await expect(
      importMentees({
        csvText: "email,name\na@example.com,Ada Lovelace\n",
        supabase,
        log: () => {
          throw new Error("log should not be called");
        },
      }),
    ).rejects.toThrow(/^Supabase upsert failed$/);
  });
});

describe("runCli", () => {
  it("validates both Mentee environment values before reading input or creating a client", async () => {
    for (const env of [
      {},
      { NEXT_PUBLIC_MENTEE_SUPABASE_URL: "https://x.supabase.co" },
      { MENTEE_SUPABASE_SERVICE_ROLE_KEY: "service-key" },
      {
        NEXT_PUBLIC_MENTEE_SUPABASE_URL: "ftp://x.supabase.co",
        MENTEE_SUPABASE_SERVICE_ROLE_KEY: "service-key",
      },
      {
        NEXT_PUBLIC_MENTEE_SUPABASE_URL: "https://user:pass@x.supabase.co",
        MENTEE_SUPABASE_SERVICE_ROLE_KEY: "service-key",
      },
    ]) {
      const readInput = vi.fn();
      const createClient = vi.fn();
      await expect(
        runCli({ env, readInput, createClient, log: () => {} }),
      ).rejects.toThrow(/NEXT_PUBLIC_MENTEE_SUPABASE_URL/);
      expect(readInput).not.toHaveBeenCalled();
      expect(createClient).not.toHaveBeenCalled();
    }
  });

  it("never falls back to General Supabase credentials", async () => {
    const readInput = vi.fn();
    const createClient = vi.fn();
    await expect(
      runCli({
        env: {
          NEXT_PUBLIC_GENERAL_SUPABASE_URL: "https://general.supabase.co",
          GENERAL_SUPABASE_SERVICE_ROLE_KEY: "general-service-key",
        },
        readInput,
        createClient,
        log: () => {},
      }),
    ).rejects.toThrow(/NEXT_PUBLIC_MENTEE_SUPABASE_URL/);
    expect(readInput).not.toHaveBeenCalled();
    expect(createClient).not.toHaveBeenCalled();
  });

  it("fails on invalid rows before creating the Supabase client", async () => {
    const readInput = vi.fn().mockResolvedValue("email,name\nbad,A\n");
    const createClient = vi.fn();
    await expect(
      runCli({
        env: {
          NEXT_PUBLIC_MENTEE_SUPABASE_URL: "https://x.supabase.co",
          MENTEE_SUPABASE_SERVICE_ROLE_KEY: "k",
        },
        readInput,
        createClient,
        log: () => {},
      }),
    ).rejects.toThrow(/invalid/i);
    expect(readInput).toHaveBeenCalledTimes(1);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("creates the client with only Mentee credentials and reports aggregate counts", async () => {
    const { supabase, upsert } = mockSupabase(() => ({
      data: [{ email: "a@example.com" }],
      error: null,
    }));
    const createClient = vi.fn(() => supabase);
    const logs = [];
    const result = await runCli({
      env: {
        NEXT_PUBLIC_MENTEE_SUPABASE_URL: " https://x.supabase.co/ ",
        MENTEE_SUPABASE_SERVICE_ROLE_KEY: " service-key ",
        NEXT_PUBLIC_GENERAL_SUPABASE_URL: "https://general.supabase.co",
        GENERAL_SUPABASE_SERVICE_ROLE_KEY: "general-key",
      },
      readInput: vi.fn().mockResolvedValue("email,name\na@example.com,Ada Lovelace\n"),
      createClient,
      log: (message) => logs.push(message),
    });
    expect(createClient).toHaveBeenCalledWith("https://x.supabase.co", "service-key", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    expect(upsert).toHaveBeenCalled();
    expect(result).toEqual({ inserted: 1, skipped: 0, duplicates: 0, rejected: 0 });
    expect(logs.join(" ")).not.toContain("a@example.com");
    expect(logs.join(" ")).not.toContain("Ada Lovelace");
  });
});
