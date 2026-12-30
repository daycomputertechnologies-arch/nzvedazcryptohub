import { createClient } from "@supabase/supabase-js";
import { parse } from "csv-parse/sync";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BATCH_SIZE = 500;

function normalizeHeader(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeName(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function isBlankRow(row) {
  return Object.values(row).every((value) => String(value ?? "").trim() === "");
}

function parseCsv(csvText) {
  try {
    return parse(String(csvText ?? ""), {
      bom: true,
      columns: (headers) => {
        const normalized = headers.map(normalizeHeader);
        const hasName = normalized.includes("name");
        const hasFullName = normalized.includes("full_name");
        if (hasName && hasFullName) {
          throw new Error("Ambiguous name headers: use only email,name or email,full_name");
        }
        const headerSet = [...normalized].sort().join(",");
        if (headerSet !== "email,full_name" && headerSet !== "email,name") {
          throw new Error("Invalid headers: expected email,name or email,full_name");
        }
        return normalized;
      },
      skip_empty_lines: true,
      relax_column_count: false,
      trim: false,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message.startsWith("Ambiguous name headers") ||
        error.message.startsWith("Invalid headers")
      ) {
        throw error;
      }
    }
    throw new Error("Invalid CSV format");
  }
}

export function parseMenteeCsv(csvText) {
  const records = parseCsv(csvText);
  const rows = [];
  let hasNameColumn = false;
  let hasFullNameColumn = false;

  for (const record of records) {
    if (isBlankRow(record)) continue;
    const keys = Object.keys(record);
    hasNameColumn = keys.includes("name");
    hasFullNameColumn = keys.includes("full_name");
    const email = String(record.email ?? "");
    const fullName = String((hasNameColumn ? record.name : record.full_name) ?? "");
    if (email.trim() === "" || fullName.trim() === "") {
      throw new Error("Invalid row: missing email or name");
    }
    rows.push({ email: email.trim(), fullName: fullName.trim() });
  }

  void hasFullNameColumn;
  return rows;
}

export function normalizeMenteeRows(rows) {
  const normalized = [];
  const rejected = [];
  for (const row of rows) {
    const email = normalizeEmail(row.email);
    const fullName = normalizeName(row.fullName);
    const reasons = [];
    if (!EMAIL_RE.test(email)) reasons.push("invalid_email");
    if (fullName.length < 2 || fullName.length > 100) reasons.push("invalid_name");
    if (reasons.length > 0) rejected.push({ reasons });
    else normalized.push({ email, fullName });
  }
  return { rows: normalized, rejected };
}

export function buildUpsertPlan(rows) {
  const seen = new Map();
  let duplicates = 0;
  for (const row of rows) {
    const existing = seen.get(row.email);
    if (existing === undefined) {
      seen.set(row.email, row.fullName);
      continue;
    }
    if (existing === row.fullName) {
      duplicates += 1;
      continue;
    }
    throw new Error("Conflicting names for the same email");
  }
  return {
    rows: [...seen.entries()].map(([email, full_name]) => ({ email, full_name })),
    duplicates,
  };
}

function preparePlan(csvText) {
  const parsed = parseMenteeCsv(csvText);
  const normalized = normalizeMenteeRows(parsed);
  if (normalized.rejected.length > 0) {
    throw new Error(`Invalid rows: ${normalized.rejected.length}`);
  }
  return buildUpsertPlan(normalized.rows);
}

async function executeUpsert({ plan, supabase, log }) {
  let inserted = 0;

  for (let start = 0; start < plan.rows.length; start += BATCH_SIZE) {
    const batch = plan.rows.slice(start, start + BATCH_SIZE);
    let result;
    try {
      const query = supabase
        .from("mentee_allowlist")
        .upsert(batch, { onConflict: "email", ignoreDuplicates: true });
      result =
        typeof query?.select === "function" ? await query.select("email") : await query;
    } catch {
      throw new Error("Supabase upsert failed");
    }
    if (result?.error) throw new Error("Supabase upsert failed");
    inserted += Array.isArray(result?.data)
      ? result.data.length
      : typeof result?.count === "number"
        ? result.count
        : batch.length;
  }

  const total = plan.rows.length;
  const skipped = Math.max(0, total - inserted);
  const summary = {
    inserted,
    skipped,
    duplicates: plan.duplicates,
    rejected: 0,
  };
  log(
    `mentees:inserted=${summary.inserted} skipped=${summary.skipped} duplicates=${summary.duplicates} rejected=${summary.rejected}`,
  );
  return summary;
}

export async function importMentees({ csvText, supabase, log = console.log }) {
  const plan = preparePlan(csvText);
  return executeUpsert({ plan, supabase, log });
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function validateEnvironment(env) {
  const url = String(env.NEXT_PUBLIC_MENTEE_SUPABASE_URL ?? "").trim();
  const key = String(env.MENTEE_SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_MENTEE_SUPABASE_URL or MENTEE_SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error("Invalid NEXT_PUBLIC_MENTEE_SUPABASE_URL");
  }
  if (
    (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") ||
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error("Invalid NEXT_PUBLIC_MENTEE_SUPABASE_URL");
  }
  return { url: url.replace(/\/+$/, ""), key };
}

export async function runCli(deps) {
  const env = deps.env ?? process.env;
  const log = deps.log ?? console.log;
  const { url, key } = validateEnvironment(env);

  const csvText = await deps.readInput();
  const plan = preparePlan(csvText);

  const supabase = deps.createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return executeUpsert({ plan, supabase, log });
}

function safeErrorMessage(error) {
  const message = error instanceof Error ? error.message : "";
  const allowedPrefixes = [
    "Missing NEXT_PUBLIC_MENTEE_SUPABASE_URL",
    "Invalid NEXT_PUBLIC_MENTEE_SUPABASE_URL",
    "Invalid CSV format",
    "Invalid headers:",
    "Ambiguous name headers:",
    "Invalid row: missing email or name",
    "Invalid rows: ",
    "Conflicting names for the same email",
    "Supabase upsert failed",
  ];
  if (allowedPrefixes.some((prefix) => message.startsWith(prefix))) return message;
  return "Mentee import failed. Check configuration, CSV headers and rows.";
}

async function main() {
  const inputPath = process.argv[2];
  const readInput = inputPath
    ? () => fs.readFile(inputPath, "utf8")
    : () => readStdin();
  await runCli({
    env: process.env,
    readInput,
    createClient,
    log: (message) => console.log(message),
  });
}

const isDirectRun = process.argv[1]
  ? import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
  : false;

if (isDirectRun) {
  main().catch((error) => {
    console.error(safeErrorMessage(error));
    process.exit(1);
  });
}
