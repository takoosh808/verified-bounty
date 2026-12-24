const NPM = ["npm", "npm-dev", "npm-peer", "npm-optional", "npm-unknown", "core"];
const NOT_TEST = "\\.test\\.tsx?$";

const surface = (name, allowed) => ({
  name: `${name}-contracts-only`,
  severity: "error",
  from: { path: `^src/client/${name}/` },
  to: { path: "^src/contracts/", pathNot: `^src/contracts/(${allowed})/` },
});

module.exports = {
  forbidden: [
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
    {
      name: "function-public-api-only",
      severity: "error",
      from: { path: "^src/domain/([^/]+)/([^/]+)/" },
      to: { path: "^src/domain/", pathNot: ["^src/domain/$1/$2/", "^src/domain/[^/]+/[^/]+/index\\.ts$"] },
    },
    { name: "domain-no-io-zones", severity: "error", from: { path: "^src/domain/" }, to: { path: "^src/(client|server)/" } },
    { name: "domain-contracts-common-only", severity: "error", from: { path: "^src/domain/" }, to: { path: "^src/contracts/", pathNot: "^src/contracts/common/" } },
    {
      name: "domain-pure-dependencies",
      severity: "error",
      from: { path: "^src/domain/", pathNot: NOT_TEST },
      to: { dependencyTypes: NPM, pathNot: "^node_modules/zod/" },
    },
    { name: "contracts-leaf", severity: "error", from: { path: "^src/contracts/" }, to: { path: "^src/(client|server|domain)/" } },
    {
      name: "contracts-only-zod",
      severity: "error",
      from: { path: "^src/contracts/", pathNot: NOT_TEST },
      to: { dependencyTypes: NPM, pathNot: "^node_modules/zod/" },
    },
    { name: "shared-leaf", severity: "error", from: { path: "^src/shared/" }, to: { path: "^src/(client|server|domain|contracts)/" } },
    { name: "client-no-server-or-domain", severity: "error", from: { path: "^src/client/" }, to: { path: "^src/(server|domain)/" } },
    {
      name: "client-no-node",
      severity: "error",
      from: { path: "^src/client/", pathNot: NOT_TEST },
      to: { dependencyTypes: ["core"] },
    },
    {
      name: "client-surfaces-isolated",
      severity: "error",
      from: { path: "^src/client/([^/]+)/" },
      to: { path: "^src/client/", pathNot: ["^src/client/$1/", "^src/client/shared/"] },
    },
    surface("participant", "common|participant"),
    surface("creator", "common|creator"),
    surface("staff", "common|staff"),
    surface("overlay", "common|overlay"),
    {
      name: "workers-isolated",
      severity: "error",
      from: { path: "^src/server/workers/([^/]+)/" },
      to: { path: "^src/server/workers/", pathNot: "^src/server/workers/$1/" },
    },
    { name: "server-no-client", severity: "error", from: { path: "^src/server/" }, to: { path: "^src/client/" } },
    {
      name: "infrastructure-sdks-in-their-zone",
      severity: "error",
      from: { pathNot: ["^src/server/(db|providers|storage)/", NOT_TEST] },
      to: { path: "^node_modules/(pg|stripe|@aws-sdk)/" },
    },
    {
      name: "ledger-db-owners-only",
      severity: "error",
      from: { pathNot: ["^src/server/(db|workers/provider-ops)/", NOT_TEST] },
      to: { path: "^src/server/db/ledger/" },
    },
    { name: "src-not-to-tests", severity: "error", from: { path: "^src/" }, to: { path: "^tests/" } },
  ],
  options: { tsPreCompilationDeps: true, doNotFollow: { path: "node_modules" } },
};
