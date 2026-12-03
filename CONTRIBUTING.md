# Contributing to scaffold-automation

Thank you for taking the time to contribute. This document explains how to do it well.

---

## Table of contents

- [Code of Conduct](#code-of-conduct)
- [Before you start](#before-you-start)
- [Development setup](#development-setup)
- [Project structure](#project-structure)
- [Making changes](#making-changes)
- [Commit conventions](#commit-conventions)
- [Pull request process](#pull-request-process)
- [Adding a new scaffold provider](#adding-a-new-scaffold-provider)
- [Running the CI checks locally](#running-the-ci-checks-locally)

---

## Code of Conduct

This project follows the [Contributor Covenant v2.1](CODE_OF_CONDUCT.md). Be respectful. Report conduct issues to the maintainer via GitHub.

---

## Before you start

- **For bugs:** search [open issues](https://github.com/shaonkabir8/scaffold-automation/issues) first. If you find one, add a reaction or a comment with your reproduction steps.
- **For features:** open a [feature request issue](https://github.com/shaonkabir8/scaffold-automation/issues/new?template=feature_request.md) first so the approach can be discussed before you invest time building it.
- **For documentation fixes, typos, or trivial changes:** a PR without a prior issue is fine.

---

## Development setup

```bash
git clone https://github.com/shaonkabir8/scaffold-automation.git
cd scaffold-automation
npm install
```

Requirements: Node.js ≥ 18, npm ≥ 9. Chrome for Testing is downloaded automatically on `npm install` for the browser tests.

---

## Project structure

```
bin/
  create-ts-puppeteer.js          # Existing generator entry (DO NOT MODIFY)
  create-scaffold-automation.js   # npm init scaffold-automation entry
src/
  cli/
    core.js                       # TTY/non-TTY handling, dispatch, exit codes
  providers/
    registry.js                   # Static provider list
    tsPuppeteer.js                 # Adapter wrapping the existing generator
  tests/
    generator.test.ts             # Existing generator tests (DO NOT MODIFY)
    browserConfig.test.ts         # Browser config tests (DO NOT MODIFY)
    index.test.ts                 # Browser E2E tests (DO NOT MODIFY)
tests/
  core.test.js                    # CLI core unit tests (mocked provider)
  tsPuppeteer.integration.test.js # Adapter integration tests (real generator)
lib/
  browserConfig.ts                # Secure browser launch defaults
templates/                        # Files copied into every generated project
docs/                             # GitHub Pages site source
```

**Hard invariants — never break these:**
- `bin/create-ts-puppeteer.js` behavior must not change.
- `lib/browserConfig.ts` secure defaults must not be weakened.
- `templates/**` must stay in sync with the existing test suite.

---

## Making changes

1. Create a feature branch from `master`:
   ```bash
   git checkout master && git pull
   git checkout -b feat/your-change
   ```

2. Make your changes. Keep each commit focused on one logical change.

3. Run the full check suite before pushing:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

4. Push and open a PR against `master`.

---

## Commit conventions

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

<body — explain what and why, not how>

<footer — breaking changes, closes #N>
```

| Type | When to use |
|---|---|
| `feat` | New user-facing feature |
| `fix` | Bug fix |
| `chore` | Build, deps, config — no production behavior change |
| `test` | Adding or fixing tests only |
| `docs` | Documentation only |
| `refactor` | Code change that is neither a fix nor a feature |
| `perf` | Performance improvement |

Scope examples: `cli`, `deps`, `provider`, `test`, `package`.

---

## Pull request process

1. Fill in the [PR template](.github/PULL_REQUEST_TEMPLATE.md) completely.
2. Link the issue your PR resolves (`Closes #N`).
3. All CI checks (lint, test on Node 18/20/22, build) must pass.
4. At least one maintainer review is required before merge.
5. PRs are merged with **merge commit** (no squash) to keep the semantic commit history intact.

---

## Adding a new scaffold provider

A provider is a plain object matching this contract:

```js
// src/providers/myProvider.js
module.exports = {
  id: 'my-provider',                      // stable, used by --provider flag
  label: 'My Provider (my-provider)',     // exact text shown in the selector
  description: 'One line description.',

  validateOptions(raw) {
    const name = (raw && raw.name || '').trim();
    if (!name) return { error: 'Project name is required.' };
    // validate name against whatever rules your generator uses
    return { options: { name } };
  },

  async create(options, ctx) {
    // ctx: { cwd: string, logger: Console }
    // generate the project, then return:
    return {
      success: true,
      projectPath: require('path').join(ctx.cwd, options.name),
      nextSteps: [],   // [] if your generator already prints its own banner
    };
  },
};
```

Then add one line to `src/providers/registry.js`:

```js
const PROVIDERS = [tsPuppeteer, require('./myProvider')];
```

That is the entire change to core. No plugin loader, no manifest file. Open a PR with the new provider file, registry update, and a matching integration test in `tests/`.

---

## Running the CI checks locally

```bash
# Lint
npm run lint

# Tests (all)
npm test

# Tests — skip the browser E2E test (useful on platforms without Chrome)
SKIP_BROWSER_TESTS=true npm test

# Build
npm run build

# Format check (what Prettier would change)
npx prettier --check .
```
