# Durable notifications with best-effort SignalR

[Cookbook](README.md) · [Русский](durable-notifications.ru.md)

## Problem
A realtime message can be lost when a connection drops. Sending before commit can also announce state that never became durable.

## Implementation
Persist notification data in SQL, commit the primary transaction, then attempt realtime delivery. The hub assigns groups based on authenticated claims: patient identity and admin role, not arbitrary client-supplied group names. Optional notification persistence failures after an already committed operation are not automatically reported as failure of that primary operation. A filtered unique idempotency key supports repeated maintenance jobs.

```mermaid
sequenceDiagram
    participant S as Domain service
    participant D as SQL Server
    participant H as SignalR hub
    participant B as Browser
    S->>D: Persist notification
    D-->>S: Commit
    S->>H: Best-effort publish
    H-->>B: Authorized group event
    B->>S: Reconcile via notification API
    S->>D: Read durable state
    S-->>B: Notifications
```
## Verification
Disconnect a synthetic browser, perform a test operation, reconnect and reload notifications through the API. Confirm unauthorized users do not receive another patient's data. Repeat reminder jobs and inspect duplicates.

## Limits
SignalR is not an exactly-once message broker. The database is the durable state; multi-instance fan-out is a separate scaling concern.

## Source and tests

- [NotificationService.cs](../../Services/NotificationService.cs)
- [NotificationHub.cs](../../Hubs/NotificationHub.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)
- [AppointmentMaintenanceService.cs](../../Services/AppointmentMaintenanceService.cs)

- [ReviewNotificationCommitOrderTests.cs](../../DentalClinic.Tests/Unit/ReviewNotificationCommitOrderTests.cs)
- [MaintenanceReminderIdempotencyTests.cs](../../DentalClinic.Tests/Integration/MaintenanceReminderIdempotencyTests.cs)

[Test strategy](../TEST_STRATEGY.md)
