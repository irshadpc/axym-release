# Axym Community

Every user-facing capability in Axym, grouped by the job you are trying to do. The TUI is the fast terminal agent; the Desktop app is the full engineering pipeline. Both share the same provider conventions, project configuration and safety model.

<!-- features:start -->
### Axym TUI — terminal agent

One standalone executable: a session UI, permission gate and headless mode built on top of the AI coding CLI you already use.

- **Sessions, providers & models** — Bring any installed agent CLI, switch models mid-session, and recover when a provider fails.
- **Chat, transcript & results** — Read the agent's work as it happens and see a structured result when the turn ends.
- **Input & editor** — A terminal composer that behaves like a real editor, with fast paths for files, history and images.
- **Modes, permissions & safety** — Decide how much the agent may do, and keep the terminal recoverable when something goes wrong.
- **Workspaces & engineering views** — Move from a conversation to the evidence, graph, health and handoff views behind it.
- **Verification, review & delivery** — Turn a change into evidence: review it, test it, scan it, and keep a reversible history.
- **Skills & customization** — Extend the agent with the same skills and project configuration the desktop app uses.
- **Multi-model, fleet & automation** — Use more than one model deliberately, watch many runs, and automate the TUI from scripts.
- **Collaboration, remote & handoff** — Keep working when you leave the terminal, and let other people follow or take over safely.
- **Runtime, recovery & operations** — Connect to the governed runtime, keep long work alive, and update safely.
- **Governed RSI (new in 0.26/0.27)** — autonomous self-improvement cycles with signed receipts, provider choice (agy/codex/opencode), `axym rsi setup` for your preferred configuration, and full gate diagnostics. See FEATURES.md → Runtime, recovery & operations.

### Axym Desktop — full app

The full engineering app: governed plan, design, code, security, review and QA runs with mission control, approval gates and an audit trail.

- **Pipeline & execution** — Turn a plain-English goal into a governed engineering run with the right amount of planning and parallelism.
- **Mission control & navigation** — Start, find and orient work without knowing the internal architecture.
- **Runs, approvals & review** — See exactly what the agent did, approve it with evidence, and compare outcomes.
- **Providers, models & routing** — Use the best available model for each stage and fail over without losing the run.
- **Intelligence & learning** — The system keeps evidence about what worked, what failed and what to try next.
- **Verification, security & governance** — Deterministic checks and non-bypassable policy sit between the model and your working tree.
- **Skills, plugins & customization** — Extend both apps with the same versioned skills, plugins and project context.
- **Operations, observability & assurance** — See the whole system's health, history and release readiness.
- **Collaboration, mobile & continuity** — Move work between people, devices and machines without losing the thread.

### Shared foundation

- **One runtime, three interfaces** — The same Rust/Tauri core backs Desktop, the TUI and the mobile bridge.
- **Safety and evidence** — The same fail-closed rules apply whichever surface you use.
- **Extensibility** — Skills, plugins and project context work across both products.

**[Open the complete feature catalog →](FEATURES.md)** — every command, screen and capability, grouped by what you are trying to do.


## Downloads

Pick your platform. Each command downloads the published archive from
`tui-v0.26.0`, extracts it, and runs the optional `--install` helper that
copies the binary into your user path.

### TUI — macOS & Linux

```bash
curl -fLO https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/axym-0.26.0-macos.tar.gz
tar xzf axym-0.26.0-macos.tar.gz
./axym-0.26.0-macos.tar.gz --install
```

### TUI — Windows

Download `axym-0.26.0-windows-x86_64.zip` from the
[release page](https://github.com/irshadpc/axym-release/releases/tag/tui-v0.26.0),
extract, and add `axym-0.26.0-windows-x86_64.exe` to your PATH.

### Desktop — macOS (one line)
### Desktop — Linux & Windows (12.16.0)

Download `axym-12.16.0-linux-x86_64.tar.gz` or `axym-12.16.0-windows-x86_64.zip`
from the [desktop-v12.16.0 release page](https://github.com/irshadpc/axym-release/releases/tag/desktop-v12.16.0).



```bash
curl -fLO https://github.com/irshadpc/axym-release/releases/download/desktop-v12.17.0/Axym_12.17.0_universal.dmg
```

Verify every download against [`SHA256SUMS.txt`](https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/SHA256SUMS.txt)
(published with each release).
<!-- features:end -->
