---
id: setup
layout: docs
title: Setup Guide
---

Configure Axym providers, account pooling, trust zones, file gates and the remote bridge.

Setup Guide

Axym discovers the agent CLIs already on your PATH. Setup is about choosing accounts, defining trust boundaries and deciding how much the agent may do — not about pasting API keys.

  ADR-0022 · zero static API keys

  Provider authentication stays with the native CLI you installed. Axym shells out to it through the permission gate; it does not store or forward a static key. Register private CLIs in ~/.axym/providers.json if they are not auto-detected.

Four setup topics

  Multi-Account Pooling
  Trust Zones
  Security & /files
  Mobile Remote · T-050

  
    One account is a starting point, not a ceiling

    Axym keys accounts as provider:label — for example claude:work-1, codex:personal or agy:client-a. Each carries its own zone, model preference and quota state. When one drains, the rotation policy picks the next eligible account.

    shellaccount poolingCopy
axym doctor                       # detect provider CLIs + accounts
axym --provider claude --mode plan   # pick a provider, read-only planning
/accounts                            # list keys, zones, quota
/race                                # compare providers before committing

    rotationPolicy accepts sticky_drain_first (default — keep the current account until its quota is exhausted) or round_robin. pinnedAccount locks a session to one key; leave it unset for automatic selection.

  

  
    Trust zones decide where work may land

    A workspace declares its allowed zones in .axym/workspace.json. An account in a zone outside that list is not eligible unless allowCrossZoneSpillover is on. Tier 2 actions can optionally require an explicit approval.

    
      
        Policy builder

        Allowed trust zonesWhich account zones this workspace may use

        
          personal
          work
          client
        

        Pinned accountEmpty = automatic selection— none —claude:work-1codex:personalagy:client-a

        Rotation policyHow the next account is chosensticky_drain_firstround_robin

        Cross-zone spilloverAllow a zone outside the allow-list

        Strict Tier 2 approvalRequire explicit approval for Tier 2 actions

      

      
        .axym/workspace.json

        Updates live as you change the policy. Copy it into your project root.

        
        Copy JSON
      

    

  

  
    Every diff passes through a gate

    /files is the read-only ledger of what the agent touched: stage, path, action and gate. Writes are gated by review; a Tier 3 freeze blocks egress entirely when the environment demands it. Nothing leaves the gate without evidence attached.

    
      ControlWhat it guarantees

        /filesComplete, readable ledger of creates and edits with their gate status.

        Approval gatesYou inspect file diffs and tool-execution requests before they touch the working tree.

        Tier 3 Freeze CardEgress is blocked and the turn is interrupted; the reason is recorded on every terminal path.

        Native-provider boundaryProvider CLIs keep their own credentials; Axym holds no static key.

      
    

    Builds are ad-hoc signed, not notarized. On macOS, clear quarantine once with xattr -d com.apple.quarantine <binary> if Gatekeeper blocks the first launch.

  

  
    Drive the TUI from your phone

    The remote bridge (T-050) serves the running TUI over TLS with a PIN gate and a QR handoff. Start it from the machine that owns the project:

    shellremote bridgeCopy
axym web --host 0.0.0.0 --pin 4821   # scan the QR code from your phone
/health                              # runtime health + connection state

    The bridge is local-first: the session stays on your workstation, and the phone is a view plus an approval surface.

    
      Experimental

      Mobile connectivity and the TLS preview are tracked under T-050. Treat them as experimental until the release notes mark them generally available.

    

  

Configure a project

Drop .axym.yaml at the project root to describe the stack, style guide, forbidden libraries and secret names. The same file is read by Desktop and TUI.

yaml.axym.yamlCopy
stack:
  runtime: node
  test: vitest
style: "2-space indent, semicolons, explicit return types"
forbidden_libs:
  - "lodash"
secrets:
  - "AXYM_*"
policy:
  max_review_depth: deep
  require_evidence: true
