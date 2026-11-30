# Architecture — scaffold-automation / ts-puppeteer provider

---

## Current pipeline (what actually exists)

```
User runs CLI
      │
      ▼
bin/create-ts-puppeteer.js
      │
      ├── Validates project name
      ├── Checks destination is empty
      ▼
templates/ (recursive copy)
      │
      ▼
Generated project directory
      │
      ├── lib/browserConfig.ts   ← reads PUPPETEER_CHROME_ARGS, PUPPETEER_PROFILE_DIR
      ├── src/index.ts           ← reads TARGET_URL
      └── src/tests/index.test.ts
```

**No network calls during scaffolding.**  
**No build step required to run the generator.**  
Chrome (for Puppeteer) is downloaded on first `npm install` inside the generated project, via `puppeteer`'s postinstall hook.

---

## Provider abstraction (design intent, not yet code)

```
scaffold-automation (ecosystem)
        │
        ├── Puppeteer provider [CURRENT]
        │       └── ts-puppeteer implementation
        │               ├── bin/create-ts-puppeteer.js
        │               ├── templates/
        │               └── lib/browserConfig.ts
        │
        ├── Playwright provider [PLANNED]
        │       └── (future implementation)
        │
        └── Future providers [PLANNED]
```

The provider abstraction is a naming and documentation commitment in this release.  
It is not a runtime abstraction in the current codebase.

---

## Secure defaults

Evidence from `lib/browserConfig.ts` (source inspected):

| Property | Default | Reason |
|---|---|---|
| Sandbox | ON (no `--no-sandbox`) | Chrome sandbox protects host from malicious pages |
| TLS verification | ON | Puppeteer 23+ removed `ignoreHTTPSErrors`; always verifies |
| User agent | Default (not spoofed) | No hardcoded UA string |
| Profile directory | Temporary | Auto-cleaned by Puppeteer on close |

Sandbox escape is opt-in via `PUPPETEER_CHROME_ARGS=--no-sandbox --disable-setuid-sandbox`.  
This is the documented escape hatch for root-owned CI environments (e.g. GitHub Actions Ubuntu runners with AppArmor).

---

## Test architecture

Three test suites (evidence from source inspection):

| Suite | File | Requires Chrome | What it tests |
|---|---|---|---|
| browserConfig.test.ts | src/tests/browserConfig.test.ts | NO | Config object construction from env vars |
| generator.test.ts | src/tests/generator.test.ts | NO | CLI scaffolding, name validation, overwrite protection |
| index.test.ts | src/tests/index.test.ts | YES | Real browser against local HTTP server |

The local HTTP server in index.test.ts means no third-party network access is required when Chrome is available.
