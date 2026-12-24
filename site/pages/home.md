---
id: home
layout: marketing
title: Axym — Autonomous engineering, with proof.
---

Axym is a local-first autonomous engineering system. Give it a goal in plain English; it plans, implements, reviews, secures and tests the work under governed approval gates, on your machine.

Local-first · MIT · 0 API keys

      Autonomous engineering,
with proof.

      Axym wraps Claude Code, Codex, OpenCode and Gemini CLI in a governed pipeline: parallel worktrees, a local MCP firewall, an iOS approval gate and a hash-chained evidence chain for every decision. Nothing leaves the machine unless you send it./Android development platform, a zero-trust MCP firewall and a context-and-cost brain that never stops learning. Every claim is backed by evidence on your machine.

      
        Download Axym 
        Read the docs 
        View architecture
      

      Measured, not claimed:

      
        - 245/245 seeded defects detected

        - 4/4 OS certifications

        - SHA-256 verified downloads

        - Hash-chained evidence

        -  capabilities

      
      
        - ● TUI v0.28.0

        - Desktop v12.18.0 macOS · v12.18.0 Linux/Windows

        - MIT licensed

        - No Axym account required

      
    

    
      
        
        axym / mission-control
        
          Desktop
          TUI
        

      

      
        
          
            
               axym

              Mission control

              Runs

              Evidence

              Providers

              Governance

              ● Local runtimeSQLite event store
No telemetry egress

            

            
              
                
                  Add rate limiting to the public API

                  run 4f2a · 6 stages · 2 providers

                

                ◆ Awaiting approval
              

              
                Plan

                Design

                Code

                Security

                Review

                QA

              

              
                Gate · review diff · 3 files

                41+ const limiter = createLimiter({ windowMs: 60_000 });

                42+ app.use("/api", limiter.middleware);

                18- app.use("/api", legacyThrottle);

                
                  Approve diff
                  Inspect files
                  Reject
                

              

              
                Verification last event 12s ago

                typecheck passed

                18 tests passed · 2 new

                QA pending review approval

              

            

            
              Run evidence

              Planner

              Designer

              Coder

              Security

              Reviewer

              QA

              0static API keys

              localrun history

            

          

        

        
          
             axym — provider discovery

            
 axym · doctor
 ---------------------------------------------------------
 PROVIDER        STATUS      MODE          NOTE
 claude          detected    stream-json   preferred
 codex           detected    cli           available
 opencode        detected    cli           available
 gemini          not found   —             install to use
 ---------------------------------------------------------
 workspace       /srv/app            trust zone: work
 policy          sticky_drain_first  strictTier2Approval = off
 keys            0 static            credentials stay with each CLI
 next            axym --provider claude --mode plan
            

            Mode: planGate: readyTelemetry: none

          

        

      

      Interface schematic · built from documented Axym capabilitiesNot a screenshot

    

  

  
    
      Inside the terminal

      One executable. A whole engineering shift.

      Most tools give you a chat box. Axym gives you a repeatable way to understand a codebase, make a change, prove it, and hand it on — from one terminal, on your machine. Follow a typical morning below. Every view and command shown is part of the TUI catalog.

    

    
      
        01OrientRead before you write
        02ShapeSay the goal, not the steps
        03ProveA diff with receipts
        04ScaleParallel, without collisions
        05Hand offWork that follows you
      

      
        axym — interactive session

        
          
            
              
                ~/src/payments — zsh — 120×36

                $ axym doctor
  claude    detected   stream-json   preferred
  codex     detected   cli           available
  keys      0 static   credentials stay with each CLI

$ axym
  /health     runtime + provider cooldowns
  /pipeline   stage by stage, not one green check
  /evidence   inspected · inferred · verified · failed

  mode: plan   trust zone: work   telemetry: none

                Find facts firstGates: ready

              

              
                Why it matters

                You walk into a project and get the state of the tools, the runtime and the work — before anything is changed. Provider discovery is a detection step, not a configuration exercise.

                /health · /pipeline · /evidence

                Explore engineering views →
              

            

          

          
            
              
                ~/src/payments — composer — plan mode

                > /po "add rate limiting to the public API"
  scope: 3 files · acceptance criteria set · 2 providers

> @src/app.ts keep the change surgical
  [Shift+Tab] plan → ask → edit → auto

  ● streaming tool calls with real paths and output
  ● message queued while the turn runs
  mode: plan   read-only   permission gate: ready

                Composer: readline + VimImages: Ctrl+I

              

              
                Why it matters

                The composer behaves like an editor: fuzzy file completion, history, pasted screenshots and queued follow-ups. Permission modes are a visible dial, not an implicit trust decision.

                @file · /po · /mode · Ctrl+R

                Explore the composer →
              

            

          

          
            
              
                ~/src/payments — governed run 4f2a — 6 stages

                  ● Plan      ✓ VERIFIED
  ● Design    ✓ VERIFIED
  ● Code      ✓ VERIFIED    3 files changed
  ● Security  ✓ VERIFIED    threat model attached
  ◆ Review    AWAITING APPROVAL
  ○ QA        QUEUED

  /review   /security   /test npm test

  RESULT  OK · VER · 18 tests passed · 0 blockers

                Reviewer: different providerEvidence: local

              

              
                Why it matters

                Each turn ends with a Result Ledger: files touched, checks that actually ran, blockers and next actions. Review can run on a different provider than the author, and independence is labelled honestly.

                /review · /security · /test · /undo

                Explore verification →
              

            

          

          
            
              
                ~/src/payments — fleet — 3 isolated runs

                $ /council "design a rate limiter"
  claude  → token bucket + per-route limits
  codex   → sliding window + Redis
  merged  → 2 candidates · 1 decision · trace kept

$ /runs start "add rate limiting" --worktree
  run 1  linked worktree · staged files isolated
  run 2  linked worktree · staged files isolated
  run 3  linked worktree · staged files isolated

$ /compare 1 2   commit · dependencies · stage spend

                Worktrees: explicit opt-inIntegration: separate decision

              

              
                Why it matters

                Get a second opinion without babysitting two sessions, then run several features at once in isolated worktrees. Events and staged files never mix, and applying a finished run is its own explicit step.

                /council · /race · /runs · /compare

                Explore fleet & automation →
              

            

          

          
            
              
                ~/src/payments — remote approval — phone

                $ /remote qr
  paired: 1 device · scoped link · revocable
  same Wi-Fi / Tailscale · no account required

  [phone] Review diff → Approve
  → reason recorded in the run evidence

$ /detach     terminal free, the run continues
$ /notify on  push when a turn finishes or fails
$ /handoff export
  brief · acceptance criteria · recovery context

                Session stays: on your workstationObservers: read-only

              

              
                Why it matters

                Work outlasts the terminal window. Approve from a phone, free the terminal without stopping the run, or hand the whole brief to the next session or person — never by copying raw state.

                /remote · /detach · /notify · /handoff

                Explore continuity →
              

            

          

        

        Five moments from a governed sessionIllustrative · commands come from the catalog

      

    

    
      Powerful where it counts. Light where it matters.

      Axym has no Axym cloud account, no API keys of its own and no telemetry. It drives the agent CLI you already installed (including multiple provider accounts via /accounts and local OpenAI-compatible servers via --provider local) and keeps orchestration, writes and evidence on your machine.

      
        1standalone executable

        0static API keys

        0telemetry egress

        curated capabilities

        121declared slash commands

        10feature groups

        91%warm prompt-cache hit

        ≤2 KBprovider handoff

      
      Cache figures come from a measured repeated ~40k-token prompt in the catalog: $0.161 cold versus $0.008 warm. TUI archives are 37–55 MB, checksummed, and run on macOS, Linux and Windows.

    

  

  
    
      One governed system

      From engineering objective to verified result.

      Axym is not a chat window with a code button. It coordinates planning, implementation, security, review and QA as one run — with deterministic policy between the model and your working tree.

    

    
      
        Autonomous execution

        Objective in. Governed run out.
Give Axym a goal and it composes the stages, routes each to a provider, and keeps the run recoverable. Long work survives failures instead of disappearing with the terminal.

        AvailableDesktop and TUI

      

      
        Local-first runtime

        Your machine owns the work.
The orchestrator, workspace writes and SQLite event store run locally. Axym ships no telemetry. Model inference is performed by the provider CLI you install, under that provider's own network boundary.

        AvailableNo Axym account · multi-account provider slots

      

      
        Provider fleet

        Use the models you already have.
Axym discovers installed agent CLIs — claude, codex, opencode, gemini, cursor-agent, copilot, agy — and routes stages across them. Credentials stay with each CLI.

        AvailableKeyless by default

      

      
        Governance

        Policy the model cannot talk past.
Trust zones, tiered approvals and a non-bypassable permission gate sit between the model and your working tree. A Tier 3 freeze interrupts the turn and records the reason.

        AvailableFail-closed gates

      

      
        Independent verification

        Review the author did not write.
Run review or security on a different provider than the coder. Axym labels whether the verifier was independent or shared the author's provider and model, so the claim is inspectable.

        AvailableCross-provider

      

      
        Evidence

        Claims require executed commands.
QA passes only when real test and build results back it up. Every finished run records an outcome score and a local history of what worked, what failed and what to try next.

        AvailableLocal audit trail

      

    

    
      Security boundary

      Axym drives provider CLIs you install yourself; it never asks for a static API key (ADR-0022). Native-provider access stays behind the permission gate. Builds are ad-hoc signed, not notarized — first launch may show a dismissible “unknown publisher” warning.

    

  

  
    
      Engineering architecture

      A pipeline you can inspect at every edge.

      Six stages, explicit gates, one evidence trail. Stage identity and execution status are separate signals: a security stage can be running, verified or failed without losing what it is.

    

    
      
        
          Axym governed pipeline
          An engineering objective enters a six-stage pipeline: Plan, Design, Code, Security, Review and QA. Approval gates sit between stages. Each stage writes evidence to a local SQLite event store. The final output is a verified result with an attached evidence trail.
          
            
              
            
          
          
            
            OBJECTIVE
            Add rate limiting to the public API
            
            
            PROVIDERS
            Installed agent CLIs · keyless
            
          
          
            
              
              
              Plan
              scope · constraints
              acceptance criteria
              ● VERIFIED
            
            
              
              
              Design
              interfaces · data
              trade-offs
              ● VERIFIED
            
            
              
              
              Code
              surgical diff
              tests alongside
              ● VERIFIED
            
            
              
              
              Security
              threat model
              evidence-grounded
              ● VERIFIED
            
            
              
              
              Review
              fresh context
              drift detection
              ◆ AWAITING APPROVAL
            
            
              
              
              QA
              real exit codes
              coverage · build
              ○ QUEUED
            
            
              - 
              - 
              - 
              - 
              - 
            
          
          
            
            LOCAL EVIDENCE
            SQLite event store · approval gates · crash-journaled side effects
            
            
            RESULT
            Verified change + evidence trail
            
            
          
        
        Illustrative run state. Stage order and gate semantics follow the documented Axym pipeline: plan → design → code → security → review → QA.

      

      
        Stage identity ≠ execution status

        Every node keeps its engineering meaning while carrying a separate lifecycle state: queued, running, awaiting approval, blocked, verified or failed.

        
          - Planning

          - Architecture

          - Implementation

          - Security

          - Code review

          - Quality assurance

        
        Read the architecture notes 

      

    

  

  
    
      Local-first, precisely

      Know exactly where your work goes.

      “Local-first” is a boundary, not a slogan. Axym owns orchestration, workspace writes and evidence on your machine. Inference belongs to the provider CLI you installed.

    

    
      
        
          On your machine

          Owned and executed by Axym locally.

          
            - Orchestrator, stage graph and run state

            - Workspace reads and gated writes

            - SQLite event store and outcome scores

            - Project configuration and trust policy

            - Approval gates and audit trail

          
        

        
          Across the provider boundary

          Controlled by the agent CLI you choose.

          
            - Prompt context sent to the selected provider

            - Model inference and provider-side retention

            - Authentication held by the native CLI

            - The provider's own network and terms

          
        

      

      
        
        Axym itself sends no telemetry. It does not claim that inference is offline: whether a request leaves your machine depends on the provider CLI and model you select. Review that provider's data policy before sending sensitive code.
      

    

  

  
    
      Find your way in

      Start where you are.

      You do not have to learn every feature to get value. Pick the job you have today — Axym meets you there, and the full catalog is one click away when you need it.

    

    
      Just lookingTry it in five stepsDownload, verify, detect a provider, start a session.→
      Writing codeMake the composer yoursReadline keys, Vim bindings, @file and image inputs.→
      Shipping a changeProve it before you shipReview, security, real test output and reversible edits.→
      Working in parallelRun more than one modelCouncil, isolated worktrees, headless runs and steering.→
      On call or pairingKeep work in motionPhone approvals, read-only viewers, notifications and handoff.→
      Going deeperRead the full catalog curated capabilities in 10 groups, plus every extra command surface.→
    

  

  
    
      
        Downloads

        Take the runtime. Keep the keys.

        Standalone TUI binaries and the Desktop app. Every published asset below is read from the release manifest with its SHA-256 digest.

      

      All releases & checksums 
    

    Loading verified release artifacts…

  

  
    
      Release history

      Shipped and dated.

      Published releases, newest first. Versions, dates and platform coverage are listed below.

    

    
      - tui-v0.24.02026-11-26
Parallel isolated runs, the /ship governed pipeline, Flow OS, a zero-trust MCP firewall and calm, anti-hang resilience.

    
  

  
    
      
        Start with a goal. Keep the evidence.

        Install a build, run axym doctor, and start your first governed session.

      

      
        Quick start 
        GitHub
