---
id: releases
layout: docs
title: Releases & Downloads
---

Download Axym TUI and Desktop builds with published SHA-256 checksums, support matrix and verified release history.

Releases & Downloads

Versions and checksums below are read from the published release manifest. If a platform has no published asset, you see an explicit “Pending release build” badge — never a dead URL or an invented hash.

Downloads

Standalone TUI archives and the Desktop app. The table further down carries full SHA-256 values and direct links.

Loading verified release artifacts…

Version & support matrix

  
    ProductLatestPlatformsStatus

    
      Axym TUIv0.28.0macOS (arm64 + x64), Linux x86_64, Windows x86_64active · 2026-12-09

      Axym Desktopv12.18.0macOS universal (.dmg), Linux x86_64, Windows x86_64active · 2026-12-23

            Supported range12.13.x – 12.18.x—supported

      End of life12.12.x and earlier—EOL

    
  

Release 12.18.0 is the first desktop build shipping macOS, Linux and Windows together. Every artifact is cross-checked against its release SHA256SUMS.txt.

Known issues & caveats

Honest disclosure of what is not fully verified in the current release, so you can decide with full information.

  - TUI account-audit PTY leg — release validation ran with this end-to-end leg skipped: it fails from host-environment drift on the build machine (fails identically on the pristine v0.27.0 tree; control experiment recorded in task T-096). Unit coverage for the shield and freeze paths passes; re-arm pending a healthy-host diagnosis.

  - RUSTSEC acceptances (VL-5c) — 9 advisory records are risk-accepted with owner, rationale and a 2027-03-21 expiry (the zip 1.3.1 cluster is pinned transitively by candle-core 0.8.4; our direct zip is migrated to 9.10.0). Published as data/acceptances.json for agents.

  - Generic-array deprecations — 16 warnings from the aes-gcm/sha2 dependency line are budgeted (16/16) pending the generic-array 1.x ecosystem migration; no behavioural change.

Nothing on this list is hidden from the fail-closed audit: each item is either enforced as a ratchet, published as machine-readable data, or tracked with an owner and expiry.

Desktop · macOS install

The macOS installer is published with v12.18.0. Pin the version shown below so you always get the matching build.

shellDesktop · macOSCopy
curl -fsSL https://github.com/irshadpc/axym-release/releases/download/desktop-v12.18.0/install-macos.sh | bash

The script downloads the universal .dmg, installs to /Applications, and clears the Gatekeeper quarantine flag. Builds are ad-hoc signed, not notarized.

Verify a download

Every release carries SHA256SUMS.txt; TUI releases also include a machine-readable release-manifest.json with version, build metadata and per-file hashes. Put the checksum file beside your download and run:

shellverifyCopy
shasum -a 256 -c --ignore-missing SHA256SUMS.txt

# Or check a single file directly
shasum -a 256 axym-0.28.0-macos.tar.gz

Published artifacts

Hashes and links below come straight from the release manifests. Copy a full SHA-256 value with the button in each row.

Loading published artifacts…

Release history

Published releases, newest first.

  - tui-v0.24.02026-11-26
Parallel isolated runs, the /ship governed pipeline, Flow OS, a zero-trust MCP firewall and calm, anti-hang resilience.
