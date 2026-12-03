# scaffold-automation

> Provider-based browser automation scaffolding. Run one command, get a working Puppeteer + TypeScript + Jest project. 🚀

[![CI](https://github.com/shaonkabir8/scaffold-automation/actions/workflows/ci.yml/badge.svg)](https://github.com/shaonkabir8/scaffold-automation/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/scaffold-automation.svg)](https://www.npmjs.com/package/scaffold-automation)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node ≥18](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)

---

## The problem it solves

Every new Puppeteer automation project starts the same way: install `puppeteer`, `typescript`, `ts-node`, `jest`, `ts-jest`, the `@types/*` packages, wire a `tsconfig.json`, a `jest.config.js`, linting, formatting and a browser-launch config — before writing a single line of automation. `scaffold-automation` does that once so you start from a working baseline every time.

---

## Requirements

- **Node.js 18+** (the generator only; created projects work best on Node 22+)
- npm ≥ 9 or yarn ≥ 1.22
- Network access to npm (Chrome for Testing downloads on first `npm install` inside the created project)

---

## Create a project

```bash
npm init scaffold-automation
```

The interactive selector appears, choose **Puppeteer Scaffold (ts-puppeteer)**, enter a project name, done.

Pass the name directly to skip the prompt:

```bash
npm init scaffold-automation my-project
```

Non-interactive (CI):

```bash
npm init scaffold-automation -- --provider ts-puppeteer --name my-project --yes
```

Legacy commands still work:

```bash
npx create-ts-puppeteer my-project
npm create ts-puppeteer@latest my-project
yarn create ts-puppeteer my-project
```

After scaffolding:

```bash
cd my-project
npm install       # installs deps and downloads Chrome for Testing
npm start         # runs the demo automation
npm test          # runs the Jest suite
```

---

## What you get

```
my-project/
├── lib/
│   └── browserConfig.ts     # Puppeteer launch config (secure defaults)
├── src/
│   ├── index.ts             # Automation entry point
│   └── tests/
│       └── index.test.ts    # Jest test against a local HTTP server
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.mjs
├── jest.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

## Scripts (in every generated project)

| Script | What it does |
|---|---|
| `npm start` | Runs `src/index.ts` with `ts-node` |
| `npm run build` | Compiles TypeScript → `dist/` |
| `npm test` | Runs the Jest suite |
| `npm run test:watch` | Jest in watch mode |
| `npm run lint` | ESLint (flat config) |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier |

---

## Configuration

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `TARGET_URL` | URL visited by the demo script |
| `PUPPETEER_CHROME_ARGS` | Extra Chrome flags (e.g. `--no-sandbox` in root CI containers) |
| `PUPPETEER_PROFILE_DIR` | Optional persistent browser profile directory |
| `PUPPETEER_EXECUTABLE_PATH` | Path to a system Chrome/Chromium |

### Secure browser defaults

`lib/browserConfig.ts` enforces:

- **Sandbox on** — no `--no-sandbox` unless you explicitly pass it via `PUPPETEER_CHROME_ARGS`
- **TLS verification always on** — certificates are always verified, never bypassed
- **No spoofed UA** — no hardcoded user-agent string
- **Temporary profiles** — fresh profile per launch; set `PUPPETEER_PROFILE_DIR` to persist one

---

## Development (this repository)

```bash
npm install
npm run lint       # ESLint 9 flat config
npm test           # all test suites
npm run build      # tsc → dist/
```

| Test file | What it covers |
|---|---|
| `src/tests/generator.test.ts` | Generator CLI — scaffold, name rules, no-overwrite, `--help` |
| `src/tests/browserConfig.test.ts` | Secure defaults and `PUPPETEER_*` env handling |
| `src/tests/index.test.ts` | Real browser run against a local HTTP server |
| `tests/core.test.js` | CLI core — selector, dispatch, exit codes, cancel, cleanup |
| `tests/tsPuppeteer.integration.test.js` | Adapter end-to-end against the real generator |

On Android/Termux where Chrome is unavailable:

```bash
SKIP_BROWSER_TESTS=true npm test
```

See [CHANGELOG.md](CHANGELOG.md) for notable changes.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `No usable sandbox!` / running as root | `PUPPETEER_CHROME_ARGS="--no-sandbox --disable-setuid-sandbox"` in `.env` |
| Chrome download fails | Set `PUPPETEER_EXECUTABLE_PATH` to a system Chrome, or see [pptr.dev](https://pptr.dev/guides/configuration#environment-variables) |
| `Could not find Chrome` | `npx puppeteer browsers install chrome` |
| Tests hang | A previous browser process is still running — kill it and retry |
| `npm init scaffold-automation` does nothing | Ensure npm ≥ 9 and you have registry access |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Quick version:

1. Fork, clone, `npm install`
2. `git checkout -b feat/my-change`
3. Commit following [Conventional Commits](https://www.conventionalcommits.org/)
4. `npm run lint && npm test` before pushing
5. Open a PR against `master`

Issues: [github.com/shaonkabir8/scaffold-automation/issues](https://github.com/shaonkabir8/scaffold-automation/issues)

---

## License

MIT — see [LICENSE](LICENSE).
