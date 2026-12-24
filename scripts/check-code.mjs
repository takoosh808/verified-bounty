import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseSync } from "oxc-parser";

const DOMAIN_GLOBALS = new Set(["Date", "process", "window", "document", "crypto", "console", "localStorage", "globalThis"]);

const isTest = (path) => /\.test\.tsx?$/.test(path);
const inDomain = (path) => path.startsWith("src/domain/");
const inLedger = (path) => path.startsWith("src/domain/ledger/");

const rules = [
  {
    applies: (path) => inDomain(path) && !isTest(path),
    check: (node) => {
      const message = "Domain code is pure. Pass time, randomness, and I/O in as input fields.";
      if (node.type === "NewExpression" && node.callee?.name === "Date") return message;
      if (node.type === "CallExpression" && node.callee?.type === "Identifier" && ["fetch", "Date"].includes(node.callee.name)) return message;
      if (node.type === "MemberExpression" && node.object?.type === "Identifier") {
        if (DOMAIN_GLOBALS.has(node.object.name)) return message;
        if (node.object.name === "Math" && node.property?.name === "random") return message;
      }
      return null;
    },
  },
  {
    applies: (path) => isTest(path) === false && (path.startsWith("src/domain/") || path.startsWith("src/client/") || path.startsWith("src/server/") || path.startsWith("src/contracts/")),
    check: (node) =>
      node.type === "FunctionDeclaration" && !node.returnType ? "Declare an explicit return type." : null,
  },
  {
    applies: (path) => inDomain(path) && !isTest(path),
    check: (node) =>
      node.type === "FunctionDeclaration" && node.params.length > 1 ? "One parameter only. Take a single input object." : null,
  },
  {
    applies: (path) => inLedger(path) && !isTest(path),
    check: (node) => {
      const message = "Money is an integer count of minor units. No floats.";
      if (node.type === "Literal" && typeof node.value === "number" && /[.eE]/.test(node.raw ?? "") && !/^0[xX]/.test(node.raw ?? "")) return message;
      if (node.type === "CallExpression" && node.callee?.name === "parseFloat") return message;
      return null;
    },
  },
];

const walk = (node, visit) => {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (typeof node.type === "string") visit(node);
  for (const key of Object.keys(node)) if (key !== "parent") walk(node[key], visit);
};

const lineOf = (source, offset) => source.slice(0, offset).split("\n").length;

export const checkSource = (path, source) => {
  const result = parseSync(path, source);
  const problems = result.errors.map((error) => ({ line: 1, message: `Parse error: ${error.message}` }));
  const active = rules.filter((rule) => rule.applies(path));
  walk(result.program, (node) => {
    for (const rule of active) {
      const message = rule.check(node);
      if (message !== null) problems.push({ line: lineOf(source, node.start), message });
    }
  });
  return problems;
};

const collect = (dir) => {
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return entry === "node_modules" ? [] : collect(path);
    return /\.(ts|tsx|mts|js|mjs|cjs)$/.test(entry) && !entry.endsWith(".d.ts") ? [path.replaceAll("\\", "/")] : [];
  });
};

const main = () => {
  let failed = 0;
  for (const file of ["src", "tests", "scripts"].flatMap(collect)) {
    for (const problem of checkSource(file, readFileSync(file, "utf8"))) {
      failed += 1;
      console.error(`${file}:${problem.line} ${problem.message}`);
    }
  }
  if (failed > 0) process.exit(1);
  console.log("code checks ok");
};

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) main();
