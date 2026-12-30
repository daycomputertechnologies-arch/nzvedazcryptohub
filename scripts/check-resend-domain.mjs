// Check whether the Resend sending domain (nzvedazcryptohub.io) is verified.
// Read-only: lists domains from the Resend API. No emails are sent.
//
// Usage:
//   node scripts/check-resend-domain.mjs
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { Resend } from "resend";

function loadEnv() {
  const file = path.join(process.cwd(), ".env.local");
  if (!existsSync(file)) return {};
  const env = {};
  for (const line of readFileSync(file, "utf-8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) env[match[1]] = match[2].trim();
  }
  return env;
}

const env = loadEnv();
const apiKey = process.env.RESEND_API_KEY?.trim() || env.RESEND_API_KEY?.trim();

if (!apiKey) {
  console.error("RESEND_API_KEY is not set.");
  process.exit(1);
}

const resend = new Resend(apiKey);
const { data, error } = await resend.domains.list();

if (error) {
  console.error("Resend API error:", JSON.stringify(error, null, 2));
  process.exit(1);
}

const domains = data?.data ?? data ?? [];
if (!Array.isArray(domains) || domains.length === 0) {
  console.log("No domains found in this Resend account.");
  process.exit(0);
}

for (const domain of domains) {
  const name = domain.name ?? domain.domain ?? "(unknown)";
  const status = domain.status ?? domain.verification_status ?? "unknown";
  const records = domain.records ?? [];
  console.log(`- ${name}: ${status}`);
  for (const record of records) {
    const rec = record.record ?? record;
    console.log(
      `    ${rec.type ?? "?"} ${rec.name ?? ""} -> ${rec.value ?? rec.content ?? ""} (status: ${rec.status ?? "?"})`,
    );
  }
}
