# NIMO-AUTOLAB

Secure college laboratory automation platform combining AutoLab and AutoDesk.

## Runtime
User → NIMO-WEB / Voice → Prompt-Aii (runtime planner) → ActionPlan → NIMO-CORE (auth/context/permission/validation/orchestration) → NIMO-AUTOLAB → Desktop Agent → PC.

## Current foundation
Phase 0: contracts/security. Phase 1: machine identity, sessions and agent enforcement. Phase 2: machine enrollment, versioned agent transport and connectivity primitives.

The Desktop Agent never executes arbitrary shell/PowerShell commands. Production transport must be authenticated and encrypted.

## Getting Started

```bash
npm install
npm run typecheck
npm test
```

## Repository Structure

- `apps/desktop-agent/` — Desktop agent runtime, enrollment, heartbeat, and transport
- `packages/protocol/` — Action allowlists and transport envelopes
- `packages/security/` — Session and payload validation
- `packages/types/` — Shared domain types
- `server/` — Machine registry, session manager, and authenticated transport bridge
- `docs/` — Architecture, protocol, security, and runtime documentation