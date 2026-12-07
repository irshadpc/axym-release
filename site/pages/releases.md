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

    
      Axym TUIv0.26.0macOS (arm64 + x64), Linux x86_64, Windows x86_64active · 2026-11-30

      Axym Desktopv12.17.0macOS universal (.dmg)active · 2026-11-04

      Axym Desktop · cross-OSv12.16.0Linux x86_64, Windows x86_64latest cross-platform build

      Supported range12.13.x – 12.17.x—supported

      End of life12.12.x and earlier—EOL

    
  

Desktop 12.17.0 ships macOS-only this cycle; Linux and Windows desktop artifacts remain at 12.16.0 until the next cross-platform build.

Desktop · macOS install

The macOS installer is published with v12.17.0. Pin the version shown below so you always get the matching build.

shellDesktop · macOSCopy
curl -fsSL https://github.com/irshadpc/axym-release/releases/download/desktop-v12.17.0/install-macos.sh | bash

The script downloads the universal .dmg, installs to /Applications, and clears the Gatekeeper quarantine flag. Builds are ad-hoc signed, not notarized.

Verify a download

Every release carries SHA256SUMS.txt; TUI releases also include a machine-readable release-manifest.json with version, build metadata and per-file hashes. Put the checksum file beside your download and run:

shellverifyCopy
shasum -a 256 -c --ignore-missing SHA256SUMS.txt

# Or check a single file directly
shasum -a 256 axym-0.26.0-macos.tar.gz

Published artifacts

Hashes and links below come straight from the release manifests. Copy a full SHA-256 value with the button in each row.

Loading published artifacts…

Release history

Published releases, newest first.

  - tui-v0.24.02026-11-26
Parallel isolated runs, the /ship governed pipeline, Flow OS, a zero-trust MCP firewall and calm, anti-hang resilience.
