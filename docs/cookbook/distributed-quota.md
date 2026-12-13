# Cross-instance fixed-window request quotas

[Cookbook](README.md) · [Русский](distributed-quota.ru.md)

## Problem
Process-local rate limiting alone cannot enforce a shared budget across replicas.

## Implementation
The quota service floors the current UTC time to a minute and identifies a row by bucket and client key. SQL Server uses a transaction-owned exclusive application lock to serialize updates, including first use before a row exists. Other relational providers use a serializable transaction; nonrelational tests use an in-process semaphore. Local ASP.NET Core rate limiting remains an additional gate.

```mermaid
flowchart TD
    A[Replica A] --> L[SQL application lock]
    B[Replica B] --> L
    L --> Q[Bucket and client row]
    Q --> D{Permit available?}
    D -->|Yes| P[Increment and commit]
    D -->|No| N[Deny]
```
## Verification
Run competing clients on an isolated SQL Server, checking the same bucket/key and window rollover. Verify errors are surfaced according to the caller's policy and cannot grant unlimited paid requests. In-process tests are useful but cannot prove cross-instance SQL behavior.

## Limits
Fixed windows permit bursts around a boundary; this is not a sliding-window or global billing cap. Measure contention before increasing throughput.

## Source and tests

- [DistributedRequestQuotaService.cs](../../Services/DistributedRequestQuotaService.cs)
- [PaidApiQuotaPolicy.cs](../../Services/PaidApiQuotaPolicy.cs)
- [PaidApiUsageWindow.cs](../../Models/PaidApiUsageWindow.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)

- [DistributedPaidApiQuotaTests.cs](../../DentalClinic.Tests/Unit/DistributedPaidApiQuotaTests.cs)

[Test strategy](../TEST_STRATEGY.md)
