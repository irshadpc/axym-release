---
id: agents
layout: docs
title: Axym for coding agents
---

Hand this page to Claude, Codex, opencode, agy or any coding agent: it sets Axym up, drives it and orchestrates it without breaking the rules. Every command is version-pinned to the current release and every step states its done criteria.

Axym for coding agents

Axym is built to be set up and driven by coding agents — Claude Code, Codex, opencode, agy, or anything that can run a shell command and parse JSON. This page is the playbook: install with checksums, verify with the doctor, run governed sessions, and never bypass the gates. Follow it top to bottom.

Machine-readable endpoints

Everything on this portal has a static twin — no auth, no login wall, no JavaScript evaluation. Resolve these URLs relative to https://www.irshadpc.in/axym-release/. An agent that reads nothing else should read agents.json and llms.txt first.

EndpointFormatWhat an agent does with it

agents.jsonJSONIndex of every consumable endpoint with format and description. Start here.

llms.txttextAgent-discovery index: what Axym is, every page and data endpoint.

llms-full.txttextAll documentation pages as plain text in one fetch.

data/capabilities.manifest.jsonJSONEvery user-facing capability: what it is, why it matters, commands, surfaces, limitations. Match the task to a capability, then run its commands.

data/releases.jsonJSONCurrent versions, dates and the version-pinned install commands. Never hardcode a version — read it from here.

data/pages.jsonJSONEvery documentation page as pure JSON (title, description, text).

pages/<id>.mdmarkdownPer-page twin of each docs page, including this one.

shellagent discovery, no browser

BASE=https://www.irshadpc.in/axym-release
curl -fsSL $BASE/agents.json | python3 -m json.tool | head -30
# find a capability by keyword, then read its entry
curl -fsSL $BASE/data/capabilities.manifest.json \
  | python3 -c "import json,sys; d=json.load(sys.stdin); print([c['id'] for c in d['capabilities'] if 'rsi' in c['id']])"

Set Axym up from scratch

Four steps, each with a done criterion. Do not skip the checksum — a release whose archive does not verify is a release you must not run.

- Install — take the commands from data/releases.json (field tui.install, keyed by platform). The block below is correct for the current release; when in doubt, re-fetch it.

- Verify — shasum -a 256 -c --ignore-missing SHA256SUMS.txt from the same release must report OK for the archive before anything executes.

- Confirm providers — axym doctor must detect at least one agent CLI (claude, codex, opencode, agy, gemini, cursor-agent, copilot). Authentication stays with each CLI; Axym stores no static key. If none are detected, install and authenticate one CLI first, then re-run.

- Start — run axym in a project directory; /health inside the session must show a live runtime.

shellmacOS · Apple Silicon · verified archive

# 1 — read the CURRENT install commands (never hardcode a version)
curl -fsSL https://www.irshadpc.in/axym-release/data/releases.json \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['tui']['install']['macos_arm'])"
# then run them:
curl -fLO https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/axym-0.26.0-macos.tar.gz
tar -xzf axym-0.26.0-macos.tar.gz
./axym-macos-arm64 --install
# 2 — verify before first run
curl -fLO https://github.com/irshadpc/axym-release/releases/download/tui-v0.26.0/SHA256SUMS.txt
shasum -a 256 -c --ignore-missing SHA256SUMS.txt
# 3 — confirm providers (done when at least one provider is detected)
axym doctor
# 4 — first governed session (done when /health shows runtime live)
cd /path/to/your/project && axym

Drive Axym and orchestrate it

Inside a session, type / for the command palette; /pipeline runs the full gated pipeline (design → code → security → review → QA), /health shows runtime state. Headless automation uses the same commands through the CLI surface.

Providers are chosen with an environment variable — useful when one provider is rate-limited:

shellprovider selection

# default provider order is configurable; pin one explicitly when needed
AXYM_RSI_PROVIDER=codex axym rsi --tier 1 --budget 1 --candidates 2
AXYM_RSI_PROVIDER=opencode axym rsi --tier 1 --budget 1 --candidates 2
AXYM_RSI_PROVIDER=agy axym rsi --tier 1 --budget 1 --candidates 2
# user preferences live in .axym/rsi-settings.json — run: axym rsi setup

Known failure modes and fixes

These are observed in real runs, not hypothetical. An agent that hits one of these should apply the fix, not improvise.

SymptomCauseFix

Download 404s or checksum failsHardcoded asset version drifted past the release tagRe-read tui.install from data/releases.json and use those exact commands

axym: command not found after installInstaller copied the binary to the user path; the shell has not picked it upOpen a new shell or hash -r; confirm with which axym

Doctor detects no providersAgent CLI missing from PATH or not authenticatedInstall and authenticate one CLI (e.g. claude, codex, opencode), then re-run axym doctor

Cycle log says provider "did not accept"Provider quota exhausted (e.g. daily/weekly usage limit)Switch provider with AXYM_RSI_PROVIDER or wait for the quota window; run axym rsi doctor to confirm readiness before retrying

Headless turn stalls on egressThe governed fence holds or freezes unknown hosts pending human approval — correct behavior, wrong context for unattended runsKill the stalled run; re-run interactively to approve the host, or use a provider whose endpoints are already allowlisted

Old build still answering after a releaseInstalled binary predates the releaseRe-run --install from the new archive, or use the built-in self-update (checksum-verified)

Orchestration rules — do not bypass

Axym is governed on purpose. These rules are what make an agent's work provable; breaking them voids the proof.

- Gates are gates. Approval fences, egress allowlists and QA stages hold work until they pass. An agent must never bypass a fence to "get unstuck" — fix the cause or stop.

- Review branches merge by a human. Autonomous improvements land on axym/rsi/* branches; the human review gate is absolute.

- Trust receipts, not prose. An accepted improvement carries an Ed25519-signed receipt with the exact statistical proof. Check the receipt before repeating or extending the claim.

- Ground every claim. "Done" means the verification command ran green — not that the plan looked right. If you cannot name the command that verified it, the claim is unverified.

- Prefer the JSON twins. Read data/pages.json and the capability manifest instead of scraping HTML; they are audited to be current and placeholder-free.

Raw markdown for every page

Every documentation page has a markdown twin at pages/<id>.md — fetch it directly when a plain-text read is enough. This page's twin: pages/agents.md. The twins regenerate from the same source as the site on every deploy, so they can never drift from what you are reading.
