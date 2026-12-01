# scaffold-automation — Phase 1 Flowchart

## 1. Package / architecture boundary

```mermaid
flowchart TD
    A["npm init scaffold-automation"] --> B["create-scaffold-automation\n(published name, Phase 1 NEW)"]
    B --> C["bin/create-scaffold-automation.js\n(NEW entry point)"]
    C --> D["src/cli/core.js\n(NEW — CLI Core)"]
    D --> E["src/providers/registry.js\n(NEW — static registry, 1 entry)"]
    E --> F["src/providers/tsPuppeteer.js\n(NEW — adapter)"]
    F -->|"spawnSync, stdio: inherit"| G["bin/create-ts-puppeteer.js\n(UNCHANGED existing generator)"]
    G --> H["templates/**\n(UNCHANGED)"]
    H --> I["Generated Project\n(UNCHANGED output)"]

    L1["yarn create ts-puppeteer"] --> G
    L2["npm create ts-puppeteer@latest"] --> G
    L3["npx create-ts-puppeteer"] --> G

    style B fill:#2563eb,color:#fff
    style C fill:#2563eb,color:#fff
    style D fill:#2563eb,color:#fff
    style E fill:#2563eb,color:#fff
    style F fill:#2563eb,color:#fff
    style G fill:#16a34a,color:#fff
    style H fill:#16a34a,color:#fff
    style I fill:#16a34a,color:#fff
```

**Legend:** blue = new in Phase 1. green = existing, unmodified, reused as-is.

---

## 2. CLI decision flow (`src/cli/core.js`)

```mermaid
flowchart TD
    Start(["Process starts"]) --> Help{"--help / -h ?"}
    Help -->|yes| PrintHelp["Print usage + provider list"] --> ExitHelp(["exit 0"])
    Help -->|no| TTYCheck{"TTY on stdin & stdout,\nand CI != 'true' ?"}

    TTYCheck -->|no, non-interactive| NonTTYFlags{"--provider AND --name\nAND --yes all given?"}
    NonTTYFlags -->|no| NonTTYFail["stderr: actionable message\n+ list of provider ids"] --> ExitFail1(["exit 1"])
    NonTTYFlags -->|yes| Validate

    TTYCheck -->|yes, interactive| HaveProvider{"--provider given?"}
    HaveProvider -->|no| Selector["Show selector\n(ts-puppeteer only entry)"] --> HaveName
    HaveProvider -->|yes| HaveName{"--name given?"}
    HaveName -->|no| PromptName["Prompt: Project name?"] --> Validate
    HaveName -->|yes| Validate

    Validate{"provider.validateOptions(name)\n— generator's own regex"}
    Validate -->|unknown provider id| UnknownProvider["stderr: unknown provider,\nlist valid ids"] --> ExitFail1
    Validate -->|invalid name| InvalidName["stderr: invalid name message"] --> ExitFail1
    Validate -->|valid| DirCheck{"target dir exists\nAND non-empty?"}

    DirCheck -->|yes, no --force| Conflict["stderr: dir exists,\nre-run with --force"] --> ExitConflict(["exit 2"])
    DirCheck -->|no, or --force given| Dispatch["provider.create(options)\n→ spawnSync bin/create-ts-puppeteer.js"]

    Dispatch --> GenResult{"generator exit code"}
    GenResult -->|non-zero| GenFail["stderr: generator failed\n(partial-dir cleanup: GAP, not yet implemented)"] --> ExitFail1
    GenResult -->|zero| Success["stdout: ✔ success\n+ next steps"] --> ExitOk(["exit 0"])

    Cancel["Ctrl+C during any prompt\n(GAP: no explicit SIGINT handler yet)"] -.-> ExitCancel(["exit 130 — target, unverified"])
```

---

## 3. Status key for implementing agents

| Symbol / color | Meaning |
|---|---|
| Blue nodes (diagram 1) | New files this issue adds |
| Green nodes (diagram 1) | Existing files, must not be modified |
| "GAP" labels (diagram 2) | Known incomplete behavior — see `issue.md` → Known Gaps. Do not mark these paths as done without an accompanying test. |
| Dotted arrow (diagram 2) | Not yet exercised/verified this session (no real TTY available for the dry run) |
