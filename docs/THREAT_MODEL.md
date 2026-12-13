# STRIDE threat model

[Handbook](README.md) · [Русский](THREAT_MODEL.ru.md) · [Security architecture](en/SECURITY.md)

Scope: browser, application process, SQL Server, external providers, static assets and operator workflows. This is a design review of documented controls at the base revision 7f73e36, not a penetration test or a certification.

## Data flow and trust boundaries

```mermaid
flowchart LR
    V[Untrusted browser] -->|HTTPS and cookies| A[Application boundary]
    A -->|EF Core| D[(SQL Server)]
    A -->|Bounded data| P[Optional AI and speech providers]
    V -->|User-initiated maps| M[Map provider]
    O[Operator] -->|Deployment secrets and cron| A
    V -->|Assets| C[External CDN]
```

| Asset | Protection goal |
|---|---|
| Identity and sessions | Confidentiality, authentic principals, revocation |
| Appointments and notifications | Ownership, durable integrity, availability |
| Provider and signing keys | Server-only secrets and controlled access |
| AI output and clinic knowledge | Bounded inputs, safe links, informational scope |
| Database and exports | Least privilege, retention, no unauthorized disclosure |

## STRIDE review

Priorities are proposed remediation order, not observed exploitation or a numerical risk assessment. Verify each control in an isolated environment.

| Category | Threat scenario | Existing controls | Residual risk / verification |
|---|---|---|---|
| Spoofing | Unauthorized account or replayed session | BCrypt, JWT validation, HttpOnly cookie, version checks | P1: MFA absent; test expiry, password changes and multi-instance revocation |
| Tampering | Conflicting schedule mutations or unauthorized record updates | Role/ownership checks, shared scheduling rules, SQL transactions and constraints | P1: verify concurrency on real SQL Server, not only InMemory |
| Repudiation | Privileged changes or disputed appointment transitions | Audit and durable records | P2: review audit coverage, access, retention and incident evidence |
| Information disclosure | Private records, exported data or credentials exposed | Ownership checks, no-store, server-side secrets, bounded exports | P1: verify tenant/role isolation, backup controls and redacted logs |
| Denial of service | Database saturation or paid API quota abuse | Local and SQL-backed quotas, timeouts, row caps, cancellation | P1: test safe degradation and enforce edge protections |
| Elevation of privilege | Patient accesses administrative or super-admin operations | Role checks, current SQL super-admin check, serialized admin mutations | P1: negative authorization matrix including final-super-admin invariant |

## Cross-cutting risks

| Boundary | Existing design | Next action |
|---|---|---|
| Browser | SameSite, origin validation, HSTS and response hardening | Test CSP report-only; inventory external scripts |
| Upload | Extension/signature and size checks | Evaluate decoding limits, metadata removal and scanning |
| AI | SQL-first facts, validated output, safe-link policy | Test injection resistance with benign fixtures; never claim medical reliability |
| Maintenance | Protected cron, idempotent reminders | Verify chat retention scheduling on each hosting environment |
| Distributed state | SQL-backed durable quota and token versions | Document per-process logout revocation and cache window; assess durable revocation |
| Delivery | CodeQL, CI, Dependabot | Confirm branch protection, dependency review and secret handling separately |

## Acceptance and governance

P1 items must be explicitly resolved or accepted by an accountable owner before real-patient use. P2 items need scheduled ownership. Record evidence with revision, environment, test result and date; unknowns stay unknown. Report suspected vulnerabilities through [private disclosure policy](../SECURITY.md), never by posting patient data or exploit details publicly.

[Commercial release gate](COMPLIANCE_RELEASE_GATE.md) · [Test strategy](TEST_STRATEGY.md) · [Operations runbook](OPERATIONS_RUNBOOK.md).
