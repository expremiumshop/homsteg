import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

function redact(text) {
  return String(text || "").replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "[REDACTED_URL]");
}

const env = process.env;
const hasMigrationUrl = Boolean(env.MIGRATION_DATABASE_URL);
const hasDatabaseUrl = Boolean(env.DATABASE_URL);

const result = spawnSync("pnpm", ["run", "db:push"], {
  encoding: "utf8",
  env,
});

const report = [
  "MIGRATION_DATABASE_URL present: " + hasMigrationUrl,
  "DATABASE_URL present: " + hasDatabaseUrl,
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
