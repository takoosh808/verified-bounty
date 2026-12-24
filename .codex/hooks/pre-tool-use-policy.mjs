import { readFileSync } from "node:fs";

const PROTECTED = [
  ".oxlintrc.json",
  "tsconfig",
  "vitest.config.ts",
  "vitest.mutation.config.ts",
  ".dependency-cruiser.cjs",
  "stryker.config.mjs",
  "package.json",
  "package-lock.json",
  "AGENTS.md",
  "scripts/",
  "lint/",
  ".github/",
  ".husky/",
  ".codex/",
];

const COMMAND_DENY = [
  [/--no-verify\b/, "Do not bypass hooks. Fix the failing check."],
  [/--no-gpg-sign\b/, "Do not bypass signing."],
  [/git\s+push\b[^\n]*(--force|--force-with-lease|\s-f\b)/, "Force pushes are forbidden."],
  [/git\s+config\b[^\n]*(core\.hooksPath|hooksPath)/, "Do not change git hook configuration."],
  [/(^|\s)(HUSKY|SKIP_HOOKS|SKIP)=/, "Do not set environment flags that skip checks."],
  [/\b(npx\s+)?(oxlint|tsc|vitest)\b[^\n]*(--no-|--passWithNoTests|--exclude)/, "Do not weaken checks with flags."],
  [/\bit\.(skip|only)\b|\bdescribe\.(skip|only)\b/, "Do not skip or focus tests."],
];

const WRITE_OPS = /(>>?|\btee\b|\bsed\s+-i|\bmv\b|\bcp\b|\brm\b|\bgit\s+(checkout|restore|apply)\b|\bperl\s+-i|\bPowerShell\b|Set-Content|Out-File|Remove-Item)/;

const deny = (reason) => {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
};

let raw = "";
try {
  raw = readFileSync(0, "utf8");
} catch {
  process.exit(0);
}

let payload = {};
try {
  payload = JSON.parse(raw);
} catch {
  payload = {};
}

const toolName = String(payload.tool_name ?? payload.toolName ?? "");
const text = JSON.stringify(payload.tool_input ?? payload.toolInput ?? payload);
const normalized = text.replaceAll("\\\\", "/").replaceAll("\\n", "\n");
const touchesProtected = (value) => PROTECTED.some((entry) => value.includes(entry));

for (const [pattern, reason] of COMMAND_DENY) {
  if (pattern.test(normalized)) deny(reason);
}

if (toolName === "apply_patch") {
  const files = [...normalized.matchAll(/\*\*\* (?:Update|Add|Delete) File: ([^\n"]+)/g)].map((match) => match[1] ?? "");
  const hit = files.find((file) => touchesProtected(file));
  if (hit !== undefined) deny(`Protected file: ${hit}. Stop and ask the user. A human changes protected files.`);
}

if (toolName === "Bash" && WRITE_OPS.test(normalized) && touchesProtected(normalized)) {
  deny("This command writes to a protected path. Stop and ask the user. A human changes protected files.");
}
