# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| 1.x     | ✅ Yes     |
| < 1.0   | ❌ No      |

## Scope

This policy covers security issues in:

- `bin/create-scaffold-automation.js` and the CLI core (`src/cli/`, `src/providers/`)
- `bin/create-ts-puppeteer.js` — the existing generator
- `lib/browserConfig.ts` — secure browser launch defaults
- The files copied into generated projects via `templates/`

It does **not** cover:

- Vulnerabilities in `puppeteer`, `typescript`, or other third-party dependencies — report those to their own maintainers and open a tracking issue here once a fix is available upstream.
- Security of automation scripts written by users of generated projects — out of scope.

## Reporting a vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Report privately via one of these channels:

1. **GitHub private vulnerability reporting** (preferred):
   [github.com/shaonkabir8/scaffold-automation/security/advisories/new](https://github.com/shaonkabir8/scaffold-automation/security/advisories/new)

2. **Email the maintainer directly** at the address on the GitHub profile:
   [@shaonkabir8](https://github.com/shaonkabir8)

Include in your report:

- A description of the vulnerability and its potential impact
- Steps to reproduce (a minimal script or command sequence is ideal)
- Any suggested fix or mitigation you have already found

## Response timeline

| Milestone | Target |
|---|---|
| Acknowledge receipt | Within 72 hours |
| Initial severity assessment | Within 7 days |
| Fix or mitigation shipped | Within 30 days for critical/high; best-effort for moderate/low |
| Public disclosure | After fix is released, coordinated with the reporter |

## Security design notes

The generator and CLI core are designed with these constraints:

- **No network requests at scaffold-time.** The generator only reads from `templates/` and writes to the local filesystem.
- **No `eval` or dynamic `require` of user-supplied strings.** The provider registry is a static in-process array.
- **Filesystem writes are scoped to the target directory.** `bin/create-ts-puppeteer.js` refuses to overwrite a non-empty directory by default.
- **Secure browser defaults are enforced in `lib/browserConfig.ts`.** Sandbox is on, TLS verification is on, no spoofed UA. Generated projects inherit these defaults.
- **Environment variable inputs are never executed as code.** `PUPPETEER_CHROME_ARGS`, `PUPPETEER_PROFILE_DIR`, and `PUPPETEER_EXECUTABLE_PATH` are passed as-is to Puppeteer's public API; they are not shell-interpolated.

## Dependency vulnerabilities

Run `npm audit` in a generated project or in this repository to see outstanding advisories. Submit a PR with an `npm audit fix` commit if one resolves issues without breaking changes. Use `chore(deps): npm audit fix` as the commit message.
