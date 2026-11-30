# BLUEPRINT — scaffold-automation provider architecture

**Status:** DRAFT — Migration from ts-puppeteer v1.0.0  
**Evidence basis:** SCAN_REPORT.md, repository HEAD cb8a6c434571e4e200494ab1e3c7b22c928cb378

---

## 1. Package identity

| Identity | Value |
|---|---|
| Ecosystem name | scaffold-automation |
| npm package name | scaffold-automation |
| Current provider | ts-puppeteer (Puppeteer + TypeScript) |
| Provider status | IMPLEMENTED |

`scaffold-automation` is the ecosystem and package identity.  
`ts-puppeteer` is the first and currently only provider implementation.  
These are not synonyms.

---

## 2. Architecture model

```
scaffold-automation
        │
        ▼
provider abstraction layer
        │
        ├── Puppeteer provider [CURRENT — ts-puppeteer]
        │       │
        │       ├── bin/create-ts-puppeteer.js (CLI generator)
        │       ├── templates/ (project template)
        │       └── lib/browserConfig.ts (browser launch config)
        │
        ├── Playwright provider [PLANNED — not implemented]
        │
        └── Future providers [PLANNED — not implemented]
```

---

## 3. Current provider boundary (ts-puppeteer)

The current provider is fully self-contained in:

| Path | Role | Protected |
|---|---|---|
| `bin/create-ts-puppeteer.js` | CLI scaffolding entry point | YES |
| `templates/` | Project template files | YES |
| `lib/browserConfig.ts` | Puppeteer launch options | YES |
| `src/index.ts` | Demo automation script | YES |

No changes to these files unless a real defect is proven.

---

## 4. Future provider extension points

A future provider (e.g. Playwright) would need to supply:

- A CLI entry point (`bin/create-<provider>.js` or a flag to a shared dispatcher)
- A template directory (`templates/<provider>/`)
- A browser configuration module (`lib/<provider>Config.ts` or equivalent)
- Provider-specific documentation

The current migration does NOT implement this abstraction layer in code.  
It is a documentation and naming commitment only.

---

## 5. CLI contract

### Current supported commands (from SCAN evidence)

```bash
npx create-ts-puppeteer <projectName>
npm create ts-puppeteer@latest <projectName>
yarn create ts-puppeteer <projectName>
npx github:shaonkabir8/ts-puppeteer <projectName>   # pre-publish workaround
```

### scaffold-automation init

**STATUS: NOT IMPLEMENTED.**  
This command does not exist. It is not created by this migration.  
Implementing it would require modifying `bin/` (protected) or introducing a new wrapper.  
No wrapper is introduced without proven need. Limitation recorded in verdict.md.

---

## 6. Package identity migration

### package.json changes required

| Field | Before | After |
|---|---|---|
| name | ts-puppeteer | scaffold-automation |
| description | (update to reflect ecosystem) | scaffold-automation: Puppeteer + TypeScript project generator — ts-puppeteer provider |
| keywords | add scaffold-automation | added |

### Backward compatibility

- `bin/create-ts-puppeteer.js` remains unchanged — existing installs continue to work
- `files` field remains `["bin", "templates"]` — no new runtime surface added
- No new dependencies introduced

---

## 7. Documentation graph

```
docs/
├── index.html          — dashboard (scaffold-automation identity)
├── api.md              — CLI and environment variable reference
├── architecture.md     — provider pipeline explanation
├── roadmap.md          — current / near-term / future
├── blueprint.md        — this file
├── verdict.md          — evidence-based readiness assessment
├── faq.md              — real troubleshooting + provider FAQ
├── SCAN_REPORT.md      — baseline evidence (Node 1)
└── VERIFICATION_LOG.md — verification evidence (Node 7)
```

### Cross-links

- index.html links to all markdown docs
- verdict.md links to SCAN_REPORT.md and VERIFICATION_LOG.md
- api.md links to architecture.md for context
- faq.md links to api.md for environment variables

---

## 8. GitHub Pages / domain migration

| Item | Status |
|---|---|
| Current docs host | https://shaonkabir8.github.io/ts-puppeteer |
| Target docs host | https://puppeteer-scaffold.js.org |
| CNAME file | NOT YET CREATED (requires DNS verification) |
| pages.yml workflow | EXISTS — deploys docs/ on push to master |

CNAME will only be created when DNS is confirmed pointing to GitHub Pages.  
Domain `puppeteer-scaffold.js.org` requires js.org PR approval.  
This is recorded as a blocker in verdict.md.

---

## 9. Release strategy

1. All docs nodes complete and verified
2. package.json identity updated to `scaffold-automation`
3. `npm pack --dry-run` verified
4. All challenge tests pass or are recorded NOT APPLICABLE
5. Git commit sequence follows Conventional Commits
6. Tag `v1.1.0` (new ecosystem identity, backward-compatible)
7. Publish to npm as `scaffold-automation`
8. Submit js.org PR for `puppeteer-scaffold.js.org`

---

## NODE 2 GATE

✅ BLUEPRINT.md exists  
✅ Agrees with SCAN_REPORT.md evidence  
✅ No future providers described as implemented  
✅ Protected paths identified  
✅ Limitations documented
