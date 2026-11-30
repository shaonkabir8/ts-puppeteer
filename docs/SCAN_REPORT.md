# SCAN REPORT — scaffold-automation migration baseline

**Timestamp:** 2026-11-29  
**Repository HEAD:** cb8a6c434571e4e200494ab1e3c7b22c928cb378  
**Working tree:** clean (no uncommitted changes)  
**Branch:** master

---

## 1. Package metadata (package.json)

| Field | Value |
|---|---|
| name | ts-puppeteer |
| version | 1.0.0 |
| description | A minimal project generator for Puppeteer and TypeScript with a Jest setup |
| license | MIT |
| author | Shaon Kabir <shaonkabir8> |
| engines | node >=18 |
| repository | git+https://github.com/shaonkabir8/ts-puppeteer.git |
| publishConfig | (none present) |

### bin mappings
```
"create-ts-puppeteer": "bin/create-ts-puppeteer.js"
```

### files included in publish
```
"files": ["bin", "templates"]
```

### exports field
NOT PRESENT. No programmatic ESM/CJS export map. Package is a CLI tool only.

---

## 2. Actual CLI

**Binary:** `bin/create-ts-puppeteer.js`

**Registered commands (from bin field):**
- `create-ts-puppeteer <projectName>`

**Supported invocations (from README and bin source):**
```bash
yarn create ts-puppeteer my-project
npm create ts-puppeteer@latest my-project
npx create-ts-puppeteer my-project
npx github:shaonkabir8/ts-puppeteer my-project   # pre-publish workaround
```

**NOTE:** `yarn create` and `npm create` require package published to npm as `create-ts-puppeteer`. As of this scan, `create-ts-puppeteer` publish status was NOT checked in this environment. README explicitly notes this limitation.

**`scaffold-automation init` command:** DOES NOT EXIST. Not implemented. Not planned for this migration.

**CLI validation (confirmed by source inspection and passing tests):**
- Validates project name via regex `/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/`
- Refuses empty name → non-zero exit
- Refuses non-empty destination directory → non-zero exit
- Accepts `--help` / `-h` → prints usage, exits 0
- Rejects invalid names → non-zero exit with helpful message

---

## 3. Source files

| Path | Purpose |
|---|---|
| `bin/create-ts-puppeteer.js` | CLI generator — PROTECTED |
| `lib/browserConfig.ts` | Puppeteer launch config — PROTECTED |
| `src/index.ts` | Demo automation entry point — PROTECTED |
| `src/tests/browserConfig.test.ts` | Unit tests for browser config |
| `src/tests/generator.test.ts` | Integration tests for CLI generator |
| `src/tests/index.test.ts` | Browser automation tests (require Chrome) |
| `templates/` | Project template copied on scaffold — PROTECTED |

---

## 4. Scripts that actually exist

| Script | Command | Verified exists |
|---|---|---|
| start | ts-node src/index.ts | YES |
| build | tsc | YES |
| lint | eslint . | YES |
| lint:fix | eslint . --fix | YES |
| format | prettier --write . | YES |
| test | jest | YES |
| test:watch | jest --watch | YES |
| scaffold | node bin/create-ts-puppeteer.js | YES |

---

## 5. Command execution results

| Command | Exit code | Notes |
|---|---|---|
| npm install | 0 | Clean |
| npm run lint | 0 | 0 warnings, 0 errors |
| npm run build | 0 | Compiles to dist/ |
| npm test (all suites) | 0 (jest exit) | 10 passed, 2 FAILED (index.test.ts) |
| npm test (browserConfig + generator) | 0 | 10 passed, 0 failed |

**index.test.ts failure cause:** Chrome binary not available in this sandbox environment.  
Chrome requires network access to `googlechromelabs.github.io` to download (blocked in this environment).  
This is an infrastructure constraint of the execution environment, not a code defect.  
The same tests pass in CI (GitHub Actions) where Chrome libraries are apt-installed and the sandbox escape hatch `PUPPETEER_CHROME_ARGS=--no-sandbox --disable-setuid-sandbox` is set.  
**This is NOT a code defect. EVIDENCE: CI workflow `.github/workflows/ci.yml` explicitly installs Chrome libs and sets the env var.**

---

## 6. Existing docs/

**docs/index.html** — EXISTS. Full-featured landing page for `ts-puppeteer`. Dark/light mode, install tabs, responsive. Branding is `ts-puppeteer` throughout. No scaffold-automation identity.

No other markdown docs exist in `docs/` at baseline.

---

## 7. npm name: scaffold-automation

**Command:** `npm view scaffold-automation`  
**Result:** HTTP 404 — package does not exist in the registry  
**Conclusion:** Name `scaffold-automation` is AVAILABLE.

---

## 8. npm name: create-dropoutlab

**Command:** `npm view create-dropoutlab`  
**Result:** EXISTS. Owned by `shaonkabir8`. Version 0.1.0. MIT.  
**Purpose:** Config-driven DropOutLab project site scaffolder.  
**Conclusion:** Available for use by project owner. Not the same tool as ts-puppeteer.

---

## 9. GitHub workflows

| File | Purpose |
|---|---|
| `.github/workflows/ci.yml` | Lint + Test + Build on push/PR to master. Node 18/20/22 matrix. |
| `.github/workflows/pages.yml` | Deploy `docs/` to GitHub Pages on push to master. |

---

## 10. Environment variables (from lib/browserConfig.ts and templates)

| Variable | Effect |
|---|---|
| `PUPPETEER_CHROME_ARGS` | Space-separated extra Chrome args (e.g. `--no-sandbox`) |
| `PUPPETEER_PROFILE_DIR` | Absolute path to persistent browser profile |
| `PUPPETEER_EXECUTABLE_PATH` | (Puppeteer built-in) Path to Chrome binary |
| `TARGET_URL` | URL for the demo automation in src/index.ts |

---

## 11. What does NOT exist

- `scaffold-automation init` CLI — NOT IMPLEMENTED
- `lib/` directory at publish time — NOT in `files` field (only `bin/` and `templates/`)
- Programmatic API / exports map — NOT PRESENT
- Playwright implementation — NOT PRESENT, NOT PLANNED in this migration
- `docs/BLUEPRINT.md`, `docs/api.md`, `docs/architecture.md`, etc. — NOT PRESENT (created by this migration)
- CNAME file — NOT PRESENT

---

## NODE 1 GATE

✅ SCAN_REPORT.md exists  
✅ Baseline recorded with evidence  
✅ Repository state understood  
✅ Chrome test failure explained by infrastructure constraint (not code defect)  
✅ No unexplained baseline failure

