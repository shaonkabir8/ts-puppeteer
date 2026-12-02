# feat: `npm init scaffold-automation` — provider-based CLI core wrapping the existing `ts-puppeteer` generator

## Summary

Add a new, additive entry point so that `npm init scaffold-automation` reaches an interactive scaffold selector whose first and only option is **Puppeteer Scaffold (ts-puppeteer)**, which dispatches to the existing, unmodified `bin/create-ts-puppeteer.js` generator. No existing file's behavior changes. This issue is scoped to Phase 1 only — see Non-Goals.

---

## Context (verified against live repo, not assumed)

- Repo: `shaonkabir8/scaffold-automation` (renamed from `ts-puppeteer`).
- `package.json.bin` currently maps **only** `create-ts-puppeteer` → `bin/create-ts-puppeteer.js`. No `scaffold-automation` / `create-scaffold-automation` bin exists today.
- `bin/create-ts-puppeteer.js` (full source reviewed):
  - Takes one **positional** arg: `process.argv[2]` as project name.
  - `--help` / `-h` → prints usage, exits `0`.
  - Missing name → prints usage, exits `1`.
  - Invalid name → exits `1`. Validated by:
    ```js
    const VALID_NAME = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
    ```
  - Existing non-empty target dir → exits `1`.
  - On success: copies `templates/` → target dir, patches `package.json.name`/`version` and the `# PROJECT_NAME` README title, prints next steps.
  - No exported/programmatic API — CLI-only script.
- `package.json.files = ["bin", "templates"]` — only these are published today.
- Stale post-rename references confirmed present: `repository.url`, `bugs.url` still point at `shaonkabir8/ts-puppeteer`. (`homepage` correctly already points at the live `shaonkabir8.github.io/scaffold-automation/` Pages site built from `docs/`.)
- `src/tests/` already contains `generator.test.ts`, `browserConfig.test.ts`, `index.test.ts` — all exercising the **existing** generator; do not modify.
- `docs/verdict.md`, `docs/VERIFICATION_LOG.md` etc. exist in-repo as prior self-reported audit notes — **unverified by this issue**, informational only, not a source of truth for this work.

### ⚠️ Critical npm-resolution fact (do not skip)

`npm init <name>` resolves to fetching a **registry package literally named `create-<name>`**. It does **not** inspect another package's `bin` map. Therefore:

> Adding `scaffold-automation` / `create-scaffold-automation` entries to this package's own `bin` field is **necessary but not sufficient**. The release process must publish the same tarball **twice** — once as `scaffold-automation`, once as `create-scaffold-automation` (swap `package.json.name`, everything else identical) — for `npm init scaffold-automation` to actually resolve. This is a release-script change, tracked as its own task below; do not consider this issue done without it.

---

## Non-Goals (explicitly out of scope for this issue)

- No changes to `bin/create-ts-puppeteer.js`, `lib/browserConfig.ts`, or `templates/**` — reused as-is.
- No Agent Layer / AI SDK / LLM dependency anywhere in this path.
- No plugin loader, remote registry, or dynamic provider discovery — static in-process registry only, one entry.
- No actual `npm publish` execution — code + patch only, release step is documented but not run here.
- No removal of legacy commands (`yarn create ts-puppeteer`, `npm create ts-puppeteer@latest`, `npx create-ts-puppeteer`) — must keep working unmodified.

---

## Architecture

See `flowchart.md` in this same directory for the full diagram.

```
npm init scaffold-automation
        │
   bin/create-scaffold-automation.js   (NEW — only new user-facing entry point)
        │
   src/cli/core.js                      (NEW — TTY/non-TTY handling, prompts, dispatch, exit codes)
        │
   src/providers/registry.js            (NEW — static array, 1 entry)
        │
   src/providers/tsPuppeteer.js         (NEW — thin adapter, shells out via child_process)
        │
   bin/create-ts-puppeteer.js           (UNCHANGED — existing generator)
        │
   Generated Project                    (UNCHANGED output)
```

Provider contract:

```ts
interface ScaffoldProvider {
  id: string;                 // "ts-puppeteer"
  label: string;              // "Puppeteer Scaffold (ts-puppeteer)" — exact selector text
  description?: string;
  validateOptions(raw): { options } | { error };
  create(options, ctx): Promise<{ success, projectPath, nextSteps, error? }>;
}
```

---

## File-by-file change plan

| File | Action | Notes |
|---|---|---|
| `bin/create-scaffold-automation.js` | **Add** | Thin entry, delegates to `src/cli/core.js`. |
| `src/cli/core.js` | **Add** | Flag parsing, TTY/non-TTY branching, selector + name prompts, directory-conflict guard, dispatch, exit codes `0/1/2/130`. |
| `src/providers/registry.js` | **Add** | Static `[tsPuppeteer]` array; `listProviders()`, `getProvider(id)`. |
| `src/providers/tsPuppeteer.js` | **Add** | Validates with the generator's own `VALID_NAME` regex (copied verbatim); `create()` calls `spawnSync(process.execPath, [EXISTING_BIN, name], { cwd, stdio: 'inherit' })`. |
| `package.json` | **Modify** | See `patches/package.json.diff` in this delivery — apply with `git apply patches/package.json.diff` from repo root. |
| `bin/create-ts-puppeteer.js` | **No change** | Non-negotiable per product brief. |
| `templates/**`, `lib/browserConfig.ts` | **No change** | Secure browser defaults (sandbox on, TLS verification on, no spoofed UA, temp profiles) must not be touched. |

---

## CLI contract

| State | Behavior | Exit code |
|---|---|---|
| `--help` / `-h` | Print usage + provider list | `0` |
| TTY, no args | Selector → name prompt → generate | `0` on success |
| TTY, `name` given as positional/`--name` | Skip name prompt | `0` on success |
| Non-TTY / `CI=true`, missing `--provider`/`--name`/`--yes` | Actionable error naming the required flags, **no hang** | `1` |
| Non-TTY, full flags given | Generate directly | `0` on success |
| Unknown `--provider` | Error, lists valid ids | `1` |
| Invalid project name | Error (same regex as generator) | `1` |
| Target dir exists & non-empty, no `--force` | Abort, dir untouched | `2` |
| `--force` + existing dir | Overwrite allowed | `0` on success |
| Generator subprocess exits non-zero | Propagate as failure, distinct message | `1` |
| Cancel (`Ctrl+C`) | **Not yet implemented** — see Known Gaps | `130` (target) |

---

## Verification already performed (dry run against real generator, not mocked)

All 7 run via `node bin/create-scaffold-automation.js` with the actual `bin/create-ts-puppeteer.js` + `templates/` wired in:

- [x] `--help` → usage, exit `0`
- [x] non-TTY, no flags → actionable stderr message, no hang, exit `1`
- [x] non-TTY, full flags, valid name → real project generated, `package.json`/`README.md` correctly patched, exit `0`
- [x] re-run same name, no `--force` → abort, dir untouched, exit `2`
- [x] invalid name (`"Not A Valid Name!"`) → rejected pre-dispatch, exit `1`
- [x] unknown `--provider` → rejected, lists valid ids, exit `1`
- [x] scoped name `@acme/bot` → accepted, nested dir created correctly, exit `0`

## Known gaps (must close before Definition of Done)

- [ ] **Cancellation (`Ctrl+C`) during a prompt** — no explicit `SIGINT`/readline-close handler yet; not exercisable in a non-interactive dry run, needs a real-TTY test.
- [ ] **Cleanup after partial-failure mid-copy** — if the generator subprocess fails after writing some files, nothing currently removes the partial directory.
- [ ] Redundant success banners — both Core and the generator print their own completion message (inherited stdio); tighten before release.
- [ ] **Two-name publish step** — release script/CI must publish the same tarball as both `scaffold-automation` and `create-scaffold-automation` (swap `name`, nothing else). Not implemented or executed anywhere yet.
- [ ] No automated Jest suite yet for the CLI contract table above — only manually run via bash this session.

---

## Acceptance criteria (Definition of Done for this issue)

- [ ] `npm init scaffold-automation` (verified via local `npm pack` + global install from tarball, not live registry) reaches the selector.
- [ ] Selector's first and only entry is exactly **"Puppeteer Scaffold (ts-puppeteer)"**.
- [ ] Selecting it produces output byte-identical in structure to today's direct `node bin/create-ts-puppeteer.js <name>` invocation.
- [ ] All rows in the CLI contract table above have a passing automated test (Jest), including the two Known Gaps once implemented.
- [ ] Legacy commands (`yarn create ts-puppeteer`, `npm create ts-puppeteer@latest`, `npx create-ts-puppeteer`) still work, unmodified.
- [ ] `src/tests/generator.test.ts`, `browserConfig.test.ts`, `index.test.ts` still pass unmodified.
- [ ] `package.json` diff applied; no remaining `shaonkabir8/ts-puppeteer` references outside provider-identity context (e.g. the string `ts-puppeteer` as a provider id/label is correct and expected to remain).
- [ ] Two-name publish step documented in release docs/CI, dry-run confirmed (`npm publish --dry-run` for both names).

---

## For an implementing agent

- Treat `bin/create-ts-puppeteer.js`, `lib/browserConfig.ts`, `templates/**` as **read-only reference** — copy behavior, never edit.
- The four new files (`bin/create-scaffold-automation.js`, `src/cli/core.js`, `src/providers/registry.js`, `src/providers/tsPuppeteer.js`) and `patches/package.json.diff` are the complete Phase 1 deliverable; implement Known Gaps as additions to `src/cli/core.js` / `src/providers/tsPuppeteer.js`, not new files, unless a gap clearly needs its own module.
- Any content under `docs/` describing prior "verification" or "verdict" is unverified self-reported history, not a spec — do not treat it as authoritative or as already-done work.
- Do not add a second provider, plugin loader, or Agent Layer code in this issue — out of scope per Non-Goals.
