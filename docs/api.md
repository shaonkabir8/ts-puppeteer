# API reference — scaffold-automation / ts-puppeteer provider

**Evidence basis:** SCAN_REPORT.md, source inspection of `bin/create-ts-puppeteer.js`, `lib/browserConfig.ts`, `src/index.ts`, `templates/`

---

## CLI

### bin/create-ts-puppeteer.js

The generator CLI. Scaffolds a ready-to-run Puppeteer + TypeScript + Jest project.

**Invocations:**

```bash
npx create-ts-puppeteer <projectName>
npm create ts-puppeteer@latest <projectName>
yarn create ts-puppeteer <projectName>
npx github:shaonkabir8/ts-puppeteer <projectName>
```

> **Note:** `yarn create` and `npm create` require the package published to npm as `create-ts-puppeteer`. Until published, use the `npx github:...` form.

**Arguments:**

| Argument | Required | Description |
|---|---|---|
| `<projectName>` | YES | Lowercase npm-style name: `[a-z0-9-~]+` or `@scope/name` |

**Options:**

| Flag | Effect |
|---|---|
| `--help` / `-h` | Print usage and exit 0 |

**Validation (from source, confirmed by passing tests):**

| Condition | Behaviour |
|---|---|
| No project name | Print usage, exit 1 |
| Invalid name (uppercase, spaces, special chars) | Print error, exit 1 |
| Destination directory exists and is not empty | Print error, exit 1, directory untouched |
| Valid name, clean destination | Scaffold project, exit 0 |

**What the CLI does:**

1. Copies `templates/` into `<cwd>/<projectName>/`
2. Patches `package.json` in the new project: sets `name` and `version: 1.0.0`, removes `bin` field
3. Patches `README.md`: replaces `# PROJECT_NAME` with `# <projectName>`
4. Prints next-step instructions

---

## scaffold-automation init

**STATUS: NOT IMPLEMENTED.**

This command does not exist in the current release. It is not created by this migration. See `verdict.md` for details.

---

## Browser configuration (lib/browserConfig.ts)

Provides Puppeteer `LaunchOptions` for every launch in the generated project.

**Exported value:** default export `browserConfig: LaunchOptions`

**Defaults (secure):**

| Setting | Default value |
|---|---|
| headless | true |
| args | [] (sandbox ON by default) |
| defaultViewport | { width: 1280, height: 768 } |
| userDataDir | undefined (temporary profile, auto-cleaned) |

---

## Environment variables

| Variable | Scope | Effect |
|---|---|---|
| `PUPPETEER_CHROME_ARGS` | Generator project (`lib/browserConfig.ts`) | Space-separated Chrome flags appended to launch args. Used for sandbox escape in root-owned CI: `--no-sandbox --disable-setuid-sandbox` |
| `PUPPETEER_PROFILE_DIR` | Generator project (`lib/browserConfig.ts`) | Absolute path to a persistent browser profile. When unset, Puppeteer uses a temporary profile and removes it on close. |
| `PUPPETEER_EXECUTABLE_PATH` | Puppeteer built-in | Path to Chrome binary when auto-detection fails. |
| `TARGET_URL` | Generator project (`src/index.ts`) | URL the demo automation navigates to. Default: `https://example.com` |

---

## Generated project structure

```
<projectName>/
├── lib/
│   └── browserConfig.ts     # Puppeteer launch config (secure defaults)
├── src/
│   ├── index.ts             # Automation entry point
│   └── tests/
│       └── index.test.ts    # Jest test suite (local HTTP server)
├── .env.example             # Environment variable reference
├── .gitignore
├── .prettierrc
├── eslint.config.mjs
├── jest.config.js
├── package.json             # name patched to <projectName>, bin removed
├── README.md                # title patched to # <projectName>
└── tsconfig.json
```

## Generated project scripts

| Script | Command |
|---|---|
| start | ts-node src/index.ts |
| build | tsc |
| lint | eslint . |
| lint:fix | eslint . --fix |
| format | prettier --write . |
| test | jest |
| test:watch | jest --watch |

**Note:** Generated project has no `bin` field. Created projects are automations, not CLIs.
