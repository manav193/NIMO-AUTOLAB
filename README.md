# NIMO-AUTOLAB

Secure college laboratory automation platform combining AutoLab and AutoDesk.

## What This Repository Is

This repository currently provides the TypeScript core contracts, security boundaries, server primitives, and Desktop Agent runtime policy layer:

- **Phase 0**: Domain types, allowlisted action protocol, and security validators.
- **Phase 1**: Machine identity, in-memory machine registry, session binding/authorization, and Desktop Agent command enforcement.
- **Phase 2**: Short-lived machine enrollment, versioned transport envelopes, and agent transport primitives.
- **Phase 3**: Desktop Agent runtime (`DesktopAgentRuntime`), safe action policy executor (`SafeActionExecutor`), bounded reconnect backoff (`ReconnectController`), and authenticated transport bridge (`AgentBridge`).

> **Note:** This repository is currently a TypeScript library and policy-enforcement foundation. It does not yet ship a standalone HTTP server, UI, or OS-level Windows/macOS process launcher; `SafeActionExecutor` is an execution-policy layer designed to sit in front of a future OS adapter.

## Runtime Flow

`User → NIMO-WEB / Voice → Prompt-Aii (runtime planner) → ActionPlan → NIMO-CORE (auth/context/permission/validation/orchestration) → NIMO-AUTOLAB → Desktop Agent → PC`

The Desktop Agent never executes arbitrary shell/PowerShell commands. Production transport must be authenticated and encrypted.

## Getting Started

Requires Node.js (v20+ recommended) and npm.

```bash
npm install
npm run build      # runs tsc --noEmit across apps/, packages/, server/, integrations/, tests/
npm run typecheck  # alias for tsc --noEmit
npm test           # runs the node:test suite via tsx
```

## Repository Structure

- `apps/desktop-agent/` — Desktop agent runtime, safe action executor, enrollment, heartbeat, reconnect backoff, and transport
- `packages/protocol/` — Action allowlists, command contracts, and versioned transport envelopes
- `packages/security/` — Session binding, credential expiry, secret rejection, and payload validation
- `packages/types/` — Shared domain types
- `server/` — API route contracts, machine registry/enrollment, session manager/authorization, and authenticated transport bridge
- `integrations/` — Integration boundary notes for `nimo-core`, `nimo-web`, and `prompt-aii`
- `tests/` — Unit and security regression tests
- `docs/` — Architecture, protocol, security, enrollment, transport, and runtime documentation