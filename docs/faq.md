# FAQ — scaffold-automation / ts-puppeteer provider

---

## Identity

### What is scaffold-automation?

`scaffold-automation` is the ecosystem and npm package identity for a provider-agnostic browser automation scaffolding platform. It currently ships one provider: `ts-puppeteer` (Puppeteer + TypeScript).

### What is ts-puppeteer?

`ts-puppeteer` is the first (and currently only) provider implementation under the `scaffold-automation` ecosystem. It scaffolds a ready-to-run Puppeteer + TypeScript + Jest project.

### Is scaffold-automation just a renamed ts-puppeteer?

No. `scaffold-automation` is the ecosystem identity; `ts-puppeteer` is the Puppeteer provider. The architecture is designed to accommodate future providers (Playwright, etc.) without redesigning the core.

### Is Playwright supported?

No. Playwright is planned as a future provider. It is not implemented in any current release. See `roadmap.md`.

---

## Installation

### Which command should I use?

```bash
npx github:shaonkabir8/ts-puppeteer my-project
```

This works before the package is published to npm. Once published:

```bash
npx create-ts-puppeteer my-project
npm create ts-puppeteer@latest my-project
yarn create ts-puppeteer my-project
```

### Does `scaffold-automation init` work?

No. That command does not exist in the current release. It is not implemented.

---

## Chrome and sandbox

### I get "Could not find Chrome" on first run in the generated project

Chrome for Testing is downloaded automatically on the first `npm install` inside the generated project. If the download fails:

1. Check network access to `googlechromelabs.github.io`
2. Set `PUPPETEER_EXECUTABLE_PATH` to an existing Chrome binary
3. Run `npx puppeteer browsers install chrome` manually in the generated project

### Tests fail with a sandbox error (Chrome cannot start)

If running in a root-owned container or CI environment with AppArmor:

```bash
PUPPETEER_CHROME_ARGS="--no-sandbox --disable-setuid-sandbox" npm test
```

This is the documented escape hatch in `lib/browserConfig.ts`. Never set this in production unless your environment requires it.

### Missing shared libraries on Linux

Install these packages:

```bash
sudo apt-get install -y libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 \
  libpango-1.0-0 libcairo2 libasound2t64 libnss3 libnspr4 libatspi2.0-0
```

### Test hangs / browser never closes

The `src/tests/index.test.ts` suite uses `afterAll` to close the browser. If a test hangs, check for unresolved promises. The `try/finally` pattern in `src/index.ts` ensures the browser closes even on error.

---

## Configuration

### How do I point the demo automation at my own site?

Set `TARGET_URL` in `.env` (copy from `.env.example`):

```
TARGET_URL=https://your-site.example.com
```

### How do I use a persistent browser profile?

Set `PUPPETEER_PROFILE_DIR` to an absolute path:

```
PUPPETEER_PROFILE_DIR=/path/to/my-profile
```

When unset, Puppeteer uses a temporary profile and removes it on close.

### How do I specify a different Chrome binary?

Set `PUPPETEER_EXECUTABLE_PATH` (Puppeteer built-in env var):

```
PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome
```

---

## Generated project

### The generated project has no bin field — is that intentional?

Yes. Created projects are browser automations, not CLI tools. The generator strips the `bin` field from the generated `package.json`.

### What does `npm start` do in the generated project?

Runs `ts-node src/index.ts` — the demo automation that navigates to `TARGET_URL` (default: `https://example.com`) and prints the page title.

### Can I write my automation code in src/index.ts?

Yes. That file is your entry point. Replace or extend the demo navigation with your own automation logic.

---

## Provider architecture diagram

```mermaid
graph TD
    SA["scaffold-automation<br/>ecosystem identity"]
    PP["Puppeteer provider<br/>CURRENT"]
    PW["Playwright provider<br/>PLANNED"]
    FP["Future providers<br/>PLANNED"]
    TP["ts-puppeteer<br/>implementation"]

    SA --> PP
    SA --> PW
    SA --> FP
    PP --> TP

    style SA fill:#7c3aed,color:#fff
    style PP fill:#0d9488,color:#fff
    style PW fill:#6b7280,color:#fff
    style FP fill:#6b7280,color:#fff
    style TP fill:#0d9488,color:#fff
```

> **Accessibility note:** The diagram above shows the provider hierarchy. scaffold-automation is the ecosystem identity at the top. The Puppeteer provider (current) connects to the ts-puppeteer implementation. Playwright and future providers are planned but not implemented.
