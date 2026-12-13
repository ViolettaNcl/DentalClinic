# Engineering decisions and trade-offs

[Project README](../README.md) · [Русский](ENGINEERING_DECISIONS.ru.md) · [Architecture](en/ARCHITECTURE.md)

Retrospective rationale for implemented architecture, not newly approved ADRs.

| Decision | Rationale | Cost / revisit trigger |
|---|---|---|
| Modular monolith | Single deployable and transactional boundaries | Measured need for independent scaling |
| SQL Server and EF Core | Relational integrity and constraints | Migration complexity; real SQL tests |
| Vanilla JS | No separate frontend build | Manual state organization; evaluate components when complexity warrants |
| HttpOnly cookie JWT | Token unavailable to browser JS | Process-local jti revocation; MFA/recovery gaps |
| Shared scheduling service | Same rules for calendar and mutations | Verify concurrent transactions on SQL |
| SQL-first Denta and validated SSE | Grounded clinic facts and structured output | Wait for complete validated response, not token streaming |
| Local Studio ML | Reproducible education without paid ML APIs | Synthetic metrics do not establish clinical performance |
| Render and external database | Independent data and container lifecycles | Cold start, network dependency and plan limits |
| Layered documentation | README for discovery, guides for tasks | Keep references synchronized with changes |

## Revisit criteria

Do not introduce microservices, new ML providers or stores just to expand the stack. Identify a measurable problem, compare alternatives, migration cost, risks and rollback first.

New ADRs should record context, considered alternatives, decision, consequences, status, verification and revisit trigger. Existing accepted ADR: [Denta SSE](DENTA_STREAMING_DECISION.md).
