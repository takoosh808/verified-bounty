import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/domain/**/*.test.ts"],
    testTimeout: 20000,
    coverage: { enabled: false },
  },
});
