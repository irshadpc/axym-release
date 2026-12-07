---
id: operations
layout: docs
title: Operations
---

Troubleshoot first launch, provider discovery and platform dependencies.

Operations

Every published build passes local verification before release. No hosted CI dependency.

Troubleshooting

  
    macOS says the app “is damaged” or “unknown publisher”
    Builds are ad-hoc signed, not notarized. Clear quarantine once with sudo xattr -dr com.apple.quarantine /Applications/Axym.app, then on Sequoia/Tahoe open System Settings → Privacy & Security → Open Anyway. For the TUI binary, use xattr -d com.apple.quarantine axym-macos-arm64.

  

  
    No provider detected by axym doctor
    The TUI needs at least one agent CLI on your PATH. Install one of claude, opencode, codex, gemini, cursor-agent, copilot or agy. Private CLIs can be registered in ~/.axym/providers.json. No API key is required by Axym itself.

  

  
    Desktop Linux fails to launch
    Minimal and server images need a system-tray library: sudo apt install libayatana-appindicator3-1 (Fedora: sudo dnf install libayatana-appindicator-gtk3). Ubuntu Desktop already includes it. For older AppImage builds, sudo apt install libfuse2.

  

  
    Desktop Windows shows a WebView2 error
    Install the WebView2 runtime. It ships with Windows 10 (1803+) and Windows 11, but stripped or enterprise images may need the standalone installer.

  

  
    A gate failed locally — what do I trust?
    Trust the gate, not the claim. Re-run the smallest failing check, read the real output, and only then claim the change is verified. A report without an executed command behind it is not evidence.

  

Platform scope

The terminal build is the primary target: new features, fixes and QA land there first. Desktop and mobile parity is follow-up work — a terminal verification claim is never widened into a cross-platform claim.
