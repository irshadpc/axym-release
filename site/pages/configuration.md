---
id: configuration
layout: docs
title: Configuration
---

Reference for Axym project settings, workspace policy and the standing invariants enforced by the runtime.

Configuration

Project-level settings plus the standing invariants that no prompt, plugin or mode can override. Type below to filter the reference.

Filter settings

  
    SettingWhereValuesWhat it controls

    
      providerCLI flag / sessionclaude, codex, agy, gemini, opencode, …Which installed agent CLI drives the current turn.

      modeCLI flag / sessionplan, interactive, headlessRead-only planning versus editable execution.

      allowedTrustZones.axym/workspace.jsonpersonal, work, clientWhich account zones may serve this workspace.

      pinnedAccount.axym/workspace.jsonaccount key or nullLocks a session to one key; empty means automatic selection.

      rotationPolicy.axym/workspace.jsonsticky_drain_first, round_robinHow the next eligible account is chosen.

      allowCrossZoneSpillover.axym/workspace.jsontrue / falseWhether an out-of-zone account may take work.

      strictTier2Approval.axym/workspace.jsontrue / falseRequires explicit approval for Tier 2 actions.

      stack / style / forbidden.axym.yamlfree-form YAMLTech stack, style guide, forbidden libs and secret names shared by Desktop and TUI.

      providers~/.axym/providers.jsonprovider descriptorsRegisters private or non-auto-detected agent CLIs.

      cache layoutruntimeshared-prefix strategyStable prompt ordering that yields the E1.2 cache hit rate.

    
  

Want to try these interactively? The Setup Guide has a live .axym/workspace.json policy builder.

Project config example

yaml.axym.yaml — project rootCopy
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

Standing invariants

These are not preferences. They are enforced by the runtime.

  
    InvariantRuleEnforced by

    
      ADR-0021Priority task steering stays inside its boundaries; it does not silently import workflow-scope authorization.Priority queue + steering tests

      ADR-0022Zero static API keys. Provider credentials stay with the native CLI behind the permission gate.Provider layer + docs gate

      ADR-0007Typed command contract: idempotency keys, expected sequence numbers and explicit event shapes.Command/event contract tests

    
  

  Do not widen a gate

  Quality checks are ratchets — they only get stricter. A build is published only after every check passes.
