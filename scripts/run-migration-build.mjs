import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

function redact(text) {
  return String(text || "").replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "[REDACTED_URL]");
}

const env = process.env;
const migrationUrl = env.MIGRATION_DATABASE_URL || env.DATABASE_URL;
const usedFallback = !env.MIGRATION_DATABASE_URL && Boolean(env.DATABASE_URL);

const result = spawnSync("pnpm", ["exec", "drizzle-kit", "migrate"], {
  encoding: "utf8",
  env: { ...env, MIGRATION_DATABASE_URL: migrationUrl },
});

const report = [
  "step: drizzle-kit migrate",
  "used DATABASE_URL fallback: " + usedFallback,
  "exit code: " + result.status,
  "--- stdout ---",
  redact(result.stdout),
  "--- stderr ---",
  redact(result.stderr),
  redact(result.error ? String(result.error) : ""),
].join("\n");

writeFileSync("migration-result.txt", report);

const build = spawnSync("pnpm", ["build"], { stdio: "inherit", env });

try {
  mkdirSync("dist/public", { recursive: true });
  writeFileSync("dist/public/migration-result.txt", report);
} catch (error) {
  console.error(error);
}

process.exit(build.status ?? 1);
