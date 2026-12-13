# Prevent overlapping appointments

[Cookbook](README.md) · [Русский](booking-integrity.ru.md)

## Problem
Two requests can see the same free slot. Checking availability in JavaScript alone cannot prevent a race.

## Implementation
Normalize clinic time through ClinicClock. Use the same scheduling service to compute availability and validate mutations. Pending and confirmed appointments with assigned doctor/time block the interval; cancelled/completed do not. Default duration is 60 minutes, grid 30 minutes and minimum lead 30 minutes. The controller checks ownership and transitions and uses a serializable relational transaction. An index on doctor, appointment date and status supports the overlap lookup.

```csharp
// Interval rule, simplified for illustration:
bool overlaps = existingStart < proposedEnd && proposedStart < existingEnd;
// Adjacent intervals do not overlap. Always validate on the server.
```

```mermaid
sequenceDiagram
    participant A as Request A
    participant API as Appointment API
    participant DB as SQL Server
    A->>API: Proposed doctor and time
    API->>DB: Validate and persist in transaction
    alt conflict
        API-->>A: 409
    else valid
        DB-->>API: Commit
        API-->>A: Success
    end
```
## Verification
On an isolated SQL Server test database submit simultaneous overlapping requests for the same doctor, then inspect committed rows. Check boundary times, cancelled records, authorization and confirmed-state restrictions. InMemory tests do not establish SQL locking behavior.

## Trade-off
A booking transaction can encounter contention or deadlock. Refresh availability instead of retrying an ambiguous mutation blindly. This recipe is a design reference, not a proof of production concurrency capacity.

## Source and tests

- [AppointmentSchedulingService.cs](../../Services/AppointmentSchedulingService.cs)
- [AppointmentStatuses.cs](../../Models/AppointmentStatuses.cs)
- [AppointmentRequestController.cs](../../Controllers/AppointmentRequestController.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)

- [AppointmentSchedulingGuardTests.cs](../../DentalClinic.Tests/Integration/AppointmentSchedulingGuardTests.cs)
- [AppointmentStatusesTests.cs](../../DentalClinic.Tests/Unit/AppointmentStatusesTests.cs)

[Test strategy](../TEST_STRATEGY.md)
