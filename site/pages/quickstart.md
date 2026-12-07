---
id: quickstart
layout: docs
title: Quick Start
---

Install Axym, verify the archive, confirm a provider CLI and start a governed session in five steps.

Quick Start

From download to your first governed session. Both products need at least one agent CLI on your PATH — and no static API key.

  Installer note

  Use the verified archive and extraction flow below. Do not pipe an unpublished installer to a shell.

1. Download and extract

Pick your platform. Each command downloads the published archive from tui-v0.26.0, extracts it, and runs the optional --install helper that copies the binary into your user path.

  macOS · Apple Silicon
  macOS · Intel
  Linux · x86_64
  Windows · x86_64

  shellTUI · verified archiveCopy

  curl -fLO https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/axym-0.26.0-macos.tar.gz
tar -xzf axym-0.26.0-macos.tar.gz
./axym-macos-arm64 --install

The macOS archive contains both axym-macos-arm64 and axym-macos-x64. Windows users can extract the zip and run axym-windows-x86_64.exe --install.

2. Verify the download

Put SHA256SUMS.txt from the same release beside the archive, then check it before you run anything.

  shellchecksum verificationCopy

  curl -fLO https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/SHA256SUMS.txt
shasum -a 256 -c --ignore-missing SHA256SUMS.txt

3. Confirm a provider

Axym detects the agent CLIs already installed on your machine. Run the doctor before starting a session:

  shellprovider discoveryCopy

  axym doctor

Detected providers can include claude, opencode, codex, gemini, cursor-agent, copilot and agy. Authentication stays with each CLI; Axym does not store a static key.

4. Start a session

Run Axym in your project. Type / for the command palette with tab completion; /health shows runtime state.

  shellfirst sessionCopy

  cd /path/to/your/project
axym
# inside the session
/health
/pipeline

5. Go headless or remote

Use headless mode for scripts and CI, or serve the running session over TLS with a PIN gate for a phone-sized approval surface.

  shellheadless and remoteCopy

  axym -p "summarize uncommitted changes"
axym web --host 0.0.0.0 --pin 4821

The remote bridge is tracked under T-050. Treat mobile connectivity and TLS preview as experimental until the feature is marked generally available.

Provider snippets

These are keyless: authentication belongs to the CLI you already installed. Pick the provider on your machine and copy the snippet.

  Claude Code
  Codex
  Antigravity
  Gemini / OpenCode

  
    shellClaude CodeCopy
# Auto-detected from PATH — no key to configure
axym doctor
axym --provider claude --mode plan
axym -p "summarize uncommitted changes"

# Inside the session
/review
/pipeline

  

  
    shellCodexCopy
# Auto-detected from PATH
axym --provider codex --mode plan
/race
/health

# Headless
axym -p "add rate limiting and tests" --provider codex

  

  
    shellAntigravity (agy)Copy
# Auto-detected from PATH
axym --provider agy --mode plan
/accounts
/race

# Register a private CLI if discovery misses it:
# ~/.axym/providers.json

  

  
    shellGemini / OpenCodeCopy
# Either CLI works as a drop-in provider
axym --provider gemini --mode plan
axym --provider opencode -p "summarize uncommitted changes"

# Switch models mid-session; the shared prefix is preserved
/settings

  

  First desktop launch

  Provider discovery walks you through detected CLIs — no keys needed. Then type a goal, watch the pipeline DAG, and approve or reject at each gate after inspecting the diffs.
