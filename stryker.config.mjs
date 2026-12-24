export default {
  testRunner: "vitest",
  vitest: { configFile: "vitest.mutation.config.ts", related: false },
  mutate: [
  "src/domain/ledger/**/*.ts",
  "src/domain/decision/**/*.ts",
  "src/domain/dispute/**/*.ts",
  "src/domain/award/**/*.ts",
  "!src/**/*.test.ts",
  "!src/**/index.ts",
  ],
  reporters: ["clear-text", "progress", "json"],
  jsonReporter: { fileName: "reports/mutation.json" },
  thresholds: { high: 90, low: 80, break: 80 },
  tempDirName: "node_modules/.stryker-tmp",
  ignorePatterns: ["dist", "coverage", "reports"],
};

