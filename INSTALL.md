# Install

## 1. Dependencies
npm i zod react react-dom
npm i -D typescript oxlint oxlint-tsgolint oxc-parser @oxlint/plugins dependency-cruiser vitest @vitest/coverage-v8 husky @types/node @types/react @types/react-dom

## 2. Files
Copy this folder into the repo root. Put the PRD at docs/PRD.md.

Layers:
1. .oxlintrc.json: native Oxlint rules (typescript, import, react, unicorn) plus the zone import bans.
2. lint/bounty-plugin.js: local Oxlint JS plugin for comment ban, ban on `as`/`!`/`any`/enums/default exports, JSON.parse, timers, and useEffect.
3. scripts/check-code.mjs: AST checks for domain purity, return types, one-param, integer money.
4. scripts/check-structure.mjs: folder-per-function and zone map.
5. .dependency-cruiser.cjs: cross-zone import graph, cycles, SDK confinement.
6. Nested AGENTS.md per zone.

## 3. Enable hooks
npm run prepare

## 4. Check the rules work
npm run lint:rules
npm run lint:plugin
Then run npm run verify.

## 5. GitHub settings (human-only)
- Replace @OWNER in .github/CODEOWNERS with a user or team the agent cannot act as.
- Branch protection on main: require pull requests, require the status check "verify", require Code Owner review, include administrators, block force pushes.
- Create the label protected-change-approved. Allow only maintainers to apply it.
- Give the agent a token that cannot merge, bypass protection, edit labels, or push to main.

## 6. Codex CLI setup
1. Copy codex-user/config.toml to ~/.codex/config.toml (Windows: %USERPROFILE%\\.codex\\config.toml). Merge, do not overwrite, if you already have one.
2. Copy codex-user/rules/default.rules to ~/.codex/rules/default.rules.
3. Set CONTEXT7_API_KEY in your user environment, outside the repo.
4. Trust the repo when Codex asks, so .codex/config.toml and its hook load. Run /hooks to confirm the hook is listed.
5. Test the rules: codex execpolicy check --pretty --rules ~/.codex/rules/default.rules -- git push origin main
   It should report forbidden.
6. Inside a Codex session run `env` and confirm no KEY, SECRET, or TOKEN variables appear.
