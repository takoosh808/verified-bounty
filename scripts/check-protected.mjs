import { execFileSync } from "node:child_process";

const PROTECTED = [
  ".oxlintrc.json",
  ".oxlintrc.tooling.json",
  "tsconfig.json",
  "tsconfig.base.json",
  "tsconfig.domain.json",
  "tsconfig.client.json",
  "tsconfig.server.json",
  "tsconfig.test.json",
  "vitest.config.ts",
  ".dependency-cruiser.cjs",
  "stryker.config.mjs",
  "vitest.mutation.config.ts",
  "package.json",
  "package-lock.json",
  "AGENTS.md",
  "CLAUDE.md",
  "scripts/",
  "lint/",
  ".github/",
  ".husky/",
  ".codex/",
];

const base = process.env.BASE_REF ?? "origin/main";
const changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
  .split("\n")
  .filter(Boolean);

const isProtected = (file) =>
  PROTECTED.some((entry) => (entry.endsWith("/") ? file.startsWith(entry) : file === entry)) || file.endsWith("/AGENTS.md");

const hits = changed.filter(isProtected);

if (hits.length > 0 && process.env.PROTECTED_CHANGE_APPROVED !== "true") {
  console.error("Protected files changed without the protected-change-approved label:");
  for (const file of hits) console.error(`  ${file}`);
  process.exit(1);
}
console.log("protected files ok");
