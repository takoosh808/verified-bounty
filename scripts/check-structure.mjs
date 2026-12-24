import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ZONES = {
  domain: ["bounty", "eligibility", "consent", "claim", "screening", "playback", "decision", "dispute", "award", "ledger", "audit", "access"],
  contracts: ["common", "participant", "creator", "staff", "overlay"],
  client: ["participant", "creator", "overlay", "staff", "shared"],
  server: ["api", "db", "providers", "storage", "workers"],
  shared: null,
};
const WORKERS = ["notifications", "audit-publisher", "provider-ops", "media-screening"];
const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const errors = [];

const visible = (dir) => readdirSync(dir).filter((name) => !name.startsWith(".") && name !== "AGENTS.md");
const isDir = (path) => statSync(path).isDirectory();
const toCamel = (name) => name.replaceAll(/-([a-z0-9])/g, (_match, char) => char.toUpperCase());
const toPascal = (name) => toCamel(name).replace(/^./, (char) => char.toUpperCase());

const walk = (dir) =>
  visible(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return isDir(path) ? walk(path) : [path];
  });

for (const file of walk("src")) {
  if (/\.(js|jsx|mjs|cjs)$/.test(file)) errors.push(`${file}: JavaScript files are not allowed in src`);
}

for (const entry of visible("src")) {
  const path = join("src", entry);
  if (!isDir(path)) errors.push(`${path}: files are not allowed directly in src`);
  else if (!(entry in ZONES)) errors.push(`${path}: unknown zone. Allowed: ${Object.keys(ZONES).join(", ")}`);
}

for (const [zone, allowed] of Object.entries(ZONES)) {
  const zoneDir = join("src", zone);
  let entries = [];
  try {
    entries = visible(zoneDir);
  } catch {
    continue;
  }
  if (allowed === null) continue;
  for (const entry of entries) {
    const path = join(zoneDir, entry);
    if (!isDir(path)) errors.push(`${path}: files are not allowed directly in ${zoneDir}`);
    else if (!allowed.includes(entry)) errors.push(`${path}: unknown folder. Allowed: ${allowed.join(", ")}`);
  }
}

try {
  for (const worker of visible("src/server/workers")) {
    if (!WORKERS.includes(worker)) errors.push(`src/server/workers/${worker}: unknown worker. Allowed: ${WORKERS.join(", ")}`);
  }
} catch {
  process.stdout.write("");
}

const checkFunctionFolder = (dir, entry) => {
  if (!KEBAB.test(entry)) errors.push(`${dir}: folder name must be kebab-case`);

  const camel = toCamel(entry);
  const pascal = toPascal(entry);
  const files = visible(dir);
  const implName = files.includes(`${entry}.tsx`) ? `${entry}.tsx` : `${entry}.ts`;
  const required = ["index.ts", implName, `${entry}.types.ts`, `${entry}.test.ts`, `${entry}.md`];

  for (const name of required) if (!files.includes(name)) errors.push(`${dir}: missing ${name}`);
  for (const name of files) if (!required.includes(name)) errors.push(`${dir}: unexpected file ${name}`);
  if (errors.some((message) => message.startsWith(`${dir}:`))) return;

  const read = (name) => readFileSync(join(dir, name), "utf8");

  for (const line of read("index.ts").split("\n").filter((text) => text.trim() !== "")) {
    if (!/^export .*;$/.test(line)) errors.push(`${dir}/index.ts: only single-line re-exports are allowed: ${line}`);
  }

  const impl = read(implName);
  const exportCount = (impl.match(/^export\s/gm) ?? []).length;
  if (exportCount !== 1) errors.push(`${dir}/${implName}: must have exactly one export, found ${exportCount}`);
  if (!new RegExp(`^export (async )?function (${camel}|${pascal})\\b`, "m").test(impl)) errors.push(`${dir}/${implName}: must export function ${camel}`);
  if (!new RegExp(`${pascal}InputSchema\\.(safeParse|parse)\\(`).test(impl)) errors.push(`${dir}/${implName}: must parse input with ${pascal}InputSchema`);
  if (!new RegExp(`${pascal}OutputSchema\\.(safeParse|parse)\\(`).test(impl)) errors.push(`${dir}/${implName}: must parse output with ${pascal}OutputSchema`);

  const types = read(`${entry}.types.ts`);
  for (const symbol of [`${pascal}InputSchema`, `${pascal}OutputSchema`, `${pascal}Input`, `${pascal}Output`]) {
    if (!new RegExp(`^export (const|type) ${symbol}\\b`, "m").test(types)) errors.push(`${dir}/${entry}.types.ts: must export ${symbol}`);
  }
  if (!/from "zod"/.test(types)) errors.push(`${dir}/${entry}.types.ts: must define schemas with zod`);

  const test = read(`${entry}.test.ts`);
  if (!/\bit\(/.test(test)) errors.push(`${dir}/${entry}.test.ts: must contain at least one test`);
  if (!/from "\.\/index"/.test(test)) errors.push(`${dir}/${entry}.test.ts: must import from "./index"`);

  const doc = read(`${entry}.md`);
  for (const heading of ["## Input", "## Output", "## Errors", "## Example"]) {
    if (!doc.includes(heading)) errors.push(`${dir}/${entry}.md: missing heading "${heading}"`);
  }
};

try {
  for (const context of visible("src/domain")) {
    const contextDir = join("src/domain", context);
    if (!isDir(contextDir)) continue;
    for (const entry of visible(contextDir)) {
      const dir = join(contextDir, entry);
      if (!isDir(dir)) errors.push(`${dir}: files are not allowed directly in a context folder`);
      else checkFunctionFolder(dir, entry);
    }
  }
} catch {
  process.stdout.write("");
}

if (errors.length > 0) {
  for (const message of errors) console.error(message);
  process.exit(1);
}
console.log("structure ok");
