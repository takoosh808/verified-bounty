# GitHub setup: rulesets and CI/CD

## 1. Create the repository
```
gh repo create <org>/verified-bounty --private --source . --remote origin --push
```

## 2. Repository ruleset
Settings -> Rules -> Rulesets -> New branch ruleset. Target `main`. Enforcement: Active. Leave the bypass list empty so administrators are covered too.

Enable:
- Restrict deletions
- Block force pushes
- Require a pull request before merging (1 approval)
- Dismiss stale approvals on new commits
- Require review from Code Owners
- Require conversation resolution
- Require status checks: `verify`, `properties`
- Require branches to be up to date before merging
- Require linear history

Required checks must pass before merge, and a ruleset with "require up to date" needs at least one defined check [web:179]. Rulesets coexist, and all applicable rules are enforced [web:182]. Unlike branch protection, multiple rulesets can target the same branch.

Gate merges on `verify` and `properties` only. Mutation runs on the PR after `fast` succeeds and nightly; leave it out of required checks so a slow run does not block merges.

## 3. Labels
```
gh label create protected-change-approved --color B60205 --description "Maintainer approval for config changes"
gh label create agent-authored --color 0E8A16
```

## 4. CODEOWNERS
Replace `@OWNER` in `.github/CODEOWNERS`. Required Code Owner review is what makes the protected-file list enforceable.

## 5. Agent identity
Machine account or GitHub App:
- Repository role: Write. Not Maintain or Admin.
- No permission to edit labels, merge, or change rulesets.
- Required approvals stay on, so an agent PR always needs a human.
An agent token cannot satisfy a Code Owner review.

## 6. Merge queue (optional)
Enable it and require `verify`. `verify.yml` listens on `merge_group` so queued merges still run.

## 7. Environments
Create a `production` environment with required reviewers for anything touching providers or the ledger. The agent cannot approve its own deployment.

## 8. Secrets and dependencies
Enable secret scanning with push protection. Add Dependabot for npm. Both are repository settings.

## 9. Order of operations
1. Push the repo. CI runs on the first PR.
2. Add CODEOWNERS and replace `@OWNER`.
3. Create the ruleset and required checks after one successful run, so the check names exist.
4. Add the agent account and confirm its PR cannot merge.
5. Test the bypass: open a PR editing `.oxlintrc.json` without the label. `verify` should fail on `check:protected`.
