## Summary

Closes #ISSUE_NUMBER

This PR migrates the package identity from `ts-puppeteer` to `scaffold-automation` and adds a complete documentation suite — all written from real repository evidence. The existing `create-ts-puppeteer` CLI and all Puppeteer/TypeScript behaviour are **completely preserved**.

**scaffold-automation** is the ecosystem identity.  
**ts-puppeteer** is the current Puppeteer provider.  
These are not synonyms and are not conflated anywhere in this PR.

---

## Preserved Behaviour

Protected implementation files are **NOT modified**:

| Path | Status |
|---|---|
| `bin/create-ts-puppeteer.js` | ✅ UNCHANGED |
| `lib/browserConfig.ts` | ✅ UNCHANGED |
| `src/` | ✅ UNCHANGED |
| `templates/` | ✅ UNCHANGED |

Evidence: `git diff origin/master..HEAD -- bin/ lib/ src/ templates/` returns empty.

Existing CLI commands continue to work without modification:
```bash
npx create-ts-puppeteer <projectName>
npm create ts-puppeteer@latest <projectName>
yarn create ts-puppeteer <projectName>
```

---

## Changes Made

### `package.json`
- `name`: `ts-puppeteer` → `scaffold-automation`
- `description`: updated to reflect ecosystem + provider relationship
- `keywords`: added `scaffold-automation`
- `bin`, `files`, `engines`: **unchanged**

### `docs/index.html`
- Title, meta description, nav brand: updated to `scaffold-automation`
- Hero badge: `scaffold-automation v1.0.0 · ts-puppeteer provider`
- `ts-puppeteer` preserved as the current provider label throughout

### New documentation files (all evidence-based)
- `docs/SCAN_REPORT.md`
- `docs/BLUEPRINT.md` + `docs/blueprint.md`
- `docs/api.md`
- `docs/architecture.md`
- `docs/roadmap.md`
- `docs/faq.md` (includes Mermaid provider architecture diagram)
- `docs/verdict.md`
- `docs/VERIFICATION_LOG.md`

---

## Verification Evidence

### Generator (this package)

| Command | Exit | Result |
|---|---|---|
| `npm run lint` | 0 | ✅ 0 errors |
| `npm run build` | 0 | ✅ dist/ compiled |
| `jest` (browserConfig + generator suites) | 0 | ✅ 10/10 passed |
| `npm publish --dry-run` | 0 | ✅ 14 files, correct content |

**Tarball SHA-256:** `959e8725349dd0772b26de058a0ca6e8696dce369d4b89a9c2c2e0f55a93630d`

### CLI from packed tarball (clean temp environment)

| Test | Result |
|---|---|
| `node bin/create-ts-puppeteer.js verify-project` | ✅ exit 0, project created |
| Generated `package.json` name | ✅ `verify-project` |
| Generated README title | ✅ `# verify-project` |
| `bin` field removed from generated project | ✅ undefined |
| `npm install` in generated project | ✅ exit 0 |
| `npm run lint` in generated project | ✅ exit 0 |
| `npm run build` in generated project | ✅ exit 0 |

### Challenge testing (all injected, all detected, all fixed)

| Challenge | Injected | Detected | Fixed |
|---|---|---|---|
| Broken documentation link | `nonexistent-doc.md` in faq.md | link checker exit 1 | ✅ |
| Corrupt package files whitelist | removed `templates` from `files[]` | templates absent from pack | ✅ |
| Missing env var in docs | deleted `PUPPETEER_CHROME_ARGS` row | source/docs mismatch | ✅ |
| Mermaid theme deviation | `#ff0000` instead of `#7c3aed` | 1 deviation found | ✅ |
| Invalid project name | `"Not A Valid Name!"` | exit 1, helpful message | ✅ |
| Non-empty destination directory | existing project dir | exit 1, guard file intact | ✅ |
| False Playwright claims | grep scan | NONE FOUND | ✅ |

---

## Known Limitations

1. **`index.test.ts` (2 browser tests)** — Chrome binary not downloadable in the execution sandbox (network blocks `googlechromelabs.github.io`). Same tests pass in GitHub Actions CI per `.github/workflows/ci.yml` evidence.
2. **`scaffold-automation init`** — not implemented. Documented as `NOT IMPLEMENTED` in `verdict.md` and `faq.md`. Not faked.
3. **Playwright provider** — not implemented. Documented as `PLANNED` in `roadmap.md`. Not falsely claimed anywhere.
4. **npm live publish** — pending npm auth token. `npm publish --dry-run` passes. Not part of this PR.
5. **`puppeteer-scaffold.js.org`** — pending js.org PR submission and DNS verification. External to this PR.
6. **Headless browser doc render** — Python `html.parser` confirms structural integrity. Visual render requires Chrome or CI.

---

## Security / Hygiene

- No credentials committed — verified by grep scan on full diff
- No tokens committed
- No unrelated files included
- No fabricated provider claims — Playwright is `PLANNED` only, confirmed by grep scan
- `npm view scaffold-automation` → HTTP 404 — name is available

---

## Commit History

```
2e81aa0 docs(blueprint): add lowercase alias for docs graph cross-link compatibility
bc0145d fix(package): migrate identity to scaffold-automation ecosystem
1f6c3e5 docs(verdict): record evidence-based readiness assessment
0f215fd docs(faq): add provider architecture FAQ and Mermaid diagram
232e919 docs(api,architecture,roadmap): document verified CLI, pipeline, and future strategy
cd3cd1c feat(docs): update dashboard with scaffold-automation ecosystem identity
f2128f8 docs(blueprint): define provider-agnostic architecture and documentation graph
232de85 chore(scan): record repository baseline and npm name availability
```

---

## Review Request

**This PR is intentionally left for manual maintainer review and merge.**

Please verify:
- [ ] Package identity is correct (`scaffold-automation`)
- [ ] Protected sources (`bin/`, `lib/`, `src/`, `templates/`) are unchanged
- [ ] Documentation accurately reflects implementation only
- [ ] No false provider claims exist
- [ ] Known limitations are acceptable for this release
- [ ] npm publish can proceed after merge (requires npm token)
