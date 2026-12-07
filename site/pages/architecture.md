---
id: architecture
layout: docs
title: Architecture — Axym
---

How Axym coordinates a governed engineering run: six stages, approval gates, provider routing, local evidence and a separate lifecycle state model.

A governed run, edge by edge.

      Axym coordinates six engineering stages under deterministic policy. This page describes the execution model, the boundary to model providers, and the evidence each stage leaves behind.

    

    
      StagesPlan · Design · Code · Security · Review · QA

      Gate modelTiered approvals · fail-closed

      RuntimeRust/Tauri core · local SQLite

      Provider authNative CLI · zero static keys

    
  

  
    
      Execution model

      Objective → stages → evidence.

      A run is composed from the goal and the evidence available. Stage-level gates decide whether the next stage may begin; approval remains a human act.

    

    
      
        
          Axym execution model
          An objective is analysed and composed into a pipeline. Six stages run in order with approval gates. Provider CLIs perform inference. Every stage writes local evidence, and QA only passes on real command results.
          
            
          
          
          OBJECTIVE
          Plain-English goal + project context + trust policy
          
          
          ORCHESTRATOR
          Composes stages, routes providers, records state
          
          
            Planscope · constraintsacceptance criteria
            Designinterfaces · datatrade-offs
            Codesurgical difftests alongside
            Securitythreat modelprioritized findings
            Reviewfresh contextspec-to-code drift
            QAreal exit codescoverage · build
          
          
            - - 
            - - 
            - 
          
          
            ◆◆◆◆◆
          
          
          APPROVAL GATES
          Human inspection of diffs and tool-execution requests
          
          PROVIDER CLIs
          claude · codex · opencode · gemini · cursor-agent · copilot · agy
          
          EVIDENCE
          Local SQLite event store · stage results · outcome scores · verification output · crash journal
          
          
        
        Documented stage order. Approval gates and provider routing are properties of the run, not decoration.

      

      
        What a gate does

        A gate is not a progress spinner. It blocks the next stage until policy is satisfied and, where required, a human approves the actual diff or tool request.

        
          - Tiered actions, explicit approval

          - Trust-zone eligibility

          - Tier 3 freeze stops egress

          - Reason recorded on every path

        
      

    

  

  
    
      Stage contract

      Each stage answers a different question.

      Stage colour is identity. It never doubles as status. The label and shape carry the state.

    

    
      
        StageQuestionEvidence producedStatus example

        
          PlanWhat is in scope, and how will we know it is done?Scope, constraints, acceptance criteriaVerified

          DesignWhich interfaces and trade-offs does the change require?Design notes, affected surfaces, risksVerified

          CodeWhat is the smallest correct diff?File changes, tests, build outputVerified

          SecurityWhat can be abused, and what must be fixed first?Threat model, findings, remediation planVerified

          ReviewDoes the diff match the spec, and is it independently sound?Findings with file and line referencesAwaiting approval

          QADid the tests and build actually pass?Executed command output and exit codesQueued

        
      
    

  

  
    
      Lifecycle states

      Ten states, never colour alone.

      Every state ships with a text label and, in the interface, a distinct icon or shape. The list below is the complete lifecycle vocabulary used by run views.

    

    
      ○ PendingNot started; waiting on composition.

      ◇ QueuedAccepted; waiting for a worker or provider.

      ● RunningExecuting now; output is streaming.

      ◆ Awaiting approvalA human gate is open.

      ■ BlockedPolicy or dependency prevents progress.

      ↻ RetryingRecovering after a classified failure.

      ✓ CompletedStage finished; evidence attached.

      ✓ VerifiedIndependent check passed on real output.

      ✕ FailedTerminal failure; reason recorded.

      ⊘ CancelledStopped by a human or a superseding run.

    
  

  
    
      Verification loop

      Evidence is a closed loop.

      The runtime does not accept a model's claim that tests passed. It records what ran, what the runner returned, and whether the result was independently checked.

    

    
      1
Execute
Run the smallest real command that can falsify the claim — typecheck, test suite, build, security scan.

      2
Record
Persist the command, exit code, output, provider, timing and cost to the local event store. Failures record the reason on every terminal path.

      3
Independently check
Route review or security to a different provider where available. Axym labels whether the verifier shared the author's provider and model.

      4
Decide
A human approves or rejects at the gate. The run's outcome score is recorded for later planning; unmeasured quality is never scored as perfect.

    

    
      Scope

      The TUI is the primary build target. Desktop and mobile parity are follow-up work, and a TUI verification claim is never widened into a cross-platform claim.
