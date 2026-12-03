## Summary

<!-- One paragraph: what does this PR do and why? -->

Closes #<!-- issue number -->

---

## Type of change

- [ ] `feat` — new user-facing feature
- [ ] `fix` — bug fix
- [ ] `chore` — build, deps, config (no behavior change)
- [ ] `test` — tests only
- [ ] `docs` — documentation only
- [ ] `refactor` — no fix, no feature
- [ ] `perf` — performance improvement

---

## Changes

<!-- List the files changed and what changed in each one.
     For new scaffold providers, name the new provider file(s). -->

| File | Action | Notes |
|---|---|---|
| | | |

---

## Invariants preserved

- [ ] `bin/create-ts-puppeteer.js` behavior is **unchanged**
- [ ] `lib/browserConfig.ts` secure defaults are **not weakened**
- [ ] `templates/**` contents still match what `src/tests/generator.test.ts` expects
- [ ] No new npm runtime dependency added without discussion in a prior issue

---

## Testing

<!-- Describe how you tested this change. -->

```bash
npm run lint
npm test
npm run build
```

- [ ] `npm run lint` — passes
- [ ] `npm test` — all suites pass (or explain any expected skip)
- [ ] `npm run build` — compiles cleanly

---

## Checklist

- [ ] Commits follow [Conventional Commits](https://www.conventionalcommits.org/)
- [ ] New code has test coverage (or existing tests cover the change)
- [ ] README / CHANGELOG updated if user-facing behavior changed
- [ ] No `console.log` left in production paths

---

## Screenshots / output (if applicable)

<!-- Paste terminal output, before/after screenshots, or generated project structure. -->
