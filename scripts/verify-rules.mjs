import { checkSource } from "./check-code.mjs";

const fn = "export function f(): void {}";
const cases = [
  { name: "Date in domain", path: "src/domain/award/f/f.ts", code: "export function f(): number { return Date.now(); }\n", expected: 1 },
  { name: "Date in server", path: "src/server/api/x.ts", code: "export function f(): number { return Date.now(); }\n", expected: 0 },
  { name: "fetch in domain", path: "src/domain/award/f/f.ts", code: "export async function f(): Promise<void> { await fetch('x'); }\n", expected: 1 },
  { name: "Math.random in domain", path: "src/domain/award/f/f.ts", code: "export function f(): number { return Math.random(); }\n", expected: 1 },
  { name: "two params in domain", path: "src/domain/award/f/f.ts", code: "export function f(a: string, b: string): void {}\n", expected: 1 },
  { name: "missing return type", path: "src/domain/award/f/f.ts", code: "export function f() {}\n", expected: 1 },
  { name: "missing return type in test allowed", path: "src/domain/award/f/f.test.ts", code: "function helper() {}\n", expected: 0 },
  { name: "float in ledger", path: "src/domain/ledger/f/f.ts", code: "export function f(): number { return 1.5; }\n", expected: 1 },
  { name: "parseFloat in ledger", path: "src/domain/ledger/f/f.ts", code: "export function f(): number { return parseFloat('1.5'); }\n", expected: 1 },
  { name: "float outside ledger", path: "src/domain/award/f/f.ts", code: "export function f(): number { return 1.5; }\n", expected: 0 },
  { name: "clean domain function", path: "src/domain/award/f/f.ts", code: fn + "\n", expected: 0 },
];

let failed = 0;
for (const testCase of cases) {
  const got = checkSource(testCase.path, testCase.code).length;
  const ok = got === testCase.expected;
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${testCase.name}: ${got} problem(s), expected ${testCase.expected}`);
}
process.exit(failed > 0 ? 1 : 0);
