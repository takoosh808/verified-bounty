import { RuleTester } from "oxlint/plugins-dev";

const ruleTester = new RuleTester();

ruleTester.run("no-comments", await import("./bounty-plugin.js").then((m) => m.default.rules["no-comments"]), {
  valid: [{ code: "// Copyright 2026 Acme\nconst a = 1;\n" }, { code: "const a = 1;\n" }],
  invalid: [
    { code: "// hi\nconst a = 1;\n", errors: 1 },
    { code: "/* oxlint-disable */\nconst a = 1;\n", errors: 1 },
    { code: "const a = 1;\n// Copyright 2026\n", errors: 1 },
  ],
});
