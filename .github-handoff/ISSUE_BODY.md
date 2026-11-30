## scaffold-automation: package identity migration and provider architecture documentation

### Problem

The `ts-puppeteer` repository has been prepared as the first provider implementation of the `scaffold-automation` ecosystem. The existing `create-ts-puppeteer` CLI and all Puppeteer behaviour remain completely intact. This issue tracks the migration work and documents the release-ready state.

### Scope (what was actually implemented and verified)

- **Package identity migration** — `name` updated to `scaffold-automation` in `package.json`; `bin`, `files`, `engines` unchanged for backward compatibility
- **Documentation created from real repository evidence:**
  - `docs/SCAN_REPORT.md` — baseline evidence (HEAD, commands, metadata, npm availability)
  - `docs/BLUEPRINT.md` — provider-agnostic architecture design
  - `docs/api.md` — real CLI reference, env vars, generated project structure
  - `docs/architecture.md` — actual pipeline, secure defaults from source
  - `docs/roadmap.md` — CURRENT / NEAR-TERM / FUTURE (Playwright under FUTURE only)
  - `docs/faq.md` — real troubleshooting + provider identity Q&A + Mermaid diagram
  - `docs/verdict.md` — evidence-based readiness assessment
  - `docs/VERIFICATION_LOG.md` — timestamps, SHAs, actual command results
- **Dashboard updated** — `docs/index.html` title, meta, nav brand updated to `scaffold-automation`; ts-puppeteer preserved as current provider label
- **Challenge testing** — 7 scenarios injected and detected (broken link, corrupt files, missing env var, Mermaid theme, invalid name, non-empty dir, identity scan)
- **Clean-room verification** — CLI scaffolded `verify-project` and `reverify-project` from packed tarball; generated projects: install ✅ lint ✅ build ✅
- **npm name confirmed** — `scaffold-automation` returns HTTP 404 on npm registry — **name is available**

### Explicit non-goals (not in this PR)

- `scaffold-automation init` — **NOT implemented**
- Playwright provider — **NOT implemented**
- Future providers — **NOT implemented**
- npm live publication — **NOT part of this PR**
- `puppeteer-scaffold.js.org` domain setup — **external / pending**

### Acceptance criteria

- [x] Implementation pushed to `feat/scaffold-automation-migration`
- [x] Verification evidence preserved in `docs/`
- [x] Documentation accurately reflects implementation state only
- [x] Package tarball valid (`npm publish --dry-run` exit 0)
- [x] Generated project works (install, lint, build)
- [x] No false provider claims anywhere
- [ ] PR opened and linked to this issue
- [ ] Human review completed
- [ ] Maintainer merges
