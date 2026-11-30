# Roadmap — scaffold-automation

---

## CURRENT (implemented and verified)

- `create-ts-puppeteer` CLI generator
- Puppeteer + TypeScript + Jest project scaffolding
- Secure browser defaults (sandbox on, TLS verification on)
- `PUPPETEER_CHROME_ARGS` escape hatch for CI environments
- `PUPPETEER_PROFILE_DIR` persistent profile support
- `TARGET_URL` configuration for demo automation
- ESLint 9 flat config, Prettier 3, TypeScript 5, Jest 30
- Local-server test suite (no third-party network required)
- GitHub Actions CI: lint + test + build on Node 18/20/22
- GitHub Pages deployment of docs/

---

## NEAR-TERM (concrete improvements, not yet scheduled)

- Publish `scaffold-automation` to npm (name available, confirmed in SCAN)
- Publish `create-ts-puppeteer` to npm (enables `yarn create` and `npm create` workflows)
- Submit `puppeteer-scaffold.js.org` to js.org (blocked on DNS verification)
- CNAME for GitHub Pages custom domain
- Version badge and CI status badge in README

---

## MID-TERM

- Provider abstraction in code (shared dispatcher CLI, provider registry)
- `scaffold-automation init --provider puppeteer` as a future unified entry point
- Template versioning

---

## FUTURE (planned, not implemented)

- **Playwright provider** — scaffolds a Playwright + TypeScript project with equivalent secure defaults
- Additional browser automation engine providers (WebDriver BiDi, etc.)
- Provider comparison documentation

**Playwright is planned. It is not implemented. It is not supported in any current release.**
