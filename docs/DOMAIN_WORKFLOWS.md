# Domain workflows and invariants

[Project README](../README.md) · [Русский](DOMAIN_WORKFLOWS.ru.md) · [API](en/API.md)

## Actors and boundaries

| Actor | Capabilities | Not authorized |
|---|---|---|
| Guest | Catalogue, doctors, public reviews, request, Denta | Other users' records, admin actions |
| Patient | Own profile, appointments, reviews, notifications, privacy requests | Other users' records, admin confirmation |
| Administrator | Requests, schedules, catalogue, moderation, analytics | Unapproved privilege elevation |
| Super-admin | Access management, audit, integrity diagnostics and knowledge review | Bypassing authorization or automatic clinical evaluation |

Server-side access checks are authoritative; visibility of UI controls is not authorization.

## Booking lifecycle

Guest/ordinary requests start pending. An admin phone booking starts confirmed. Confirmation requires doctor and time. A patient may cancel or reschedule an own pending request; confirmed changes require contacting the clinic. Completed is terminal. A same-state update is allowed by the model but is not a reason to duplicate notifications.

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> confirmed
    pending --> cancelled
    confirmed --> completed
    confirmed --> cancelled
    cancelled --> pending
    completed --> [*]
```

```mermaid
sequenceDiagram
    participant UI as Browser
    participant API as Appointment API
    participant S as Scheduling service
    participant DB as SQL Server
    UI->>API: Create or update
    API->>S: Validate time, doctor and status
    S->>DB: Check active overlaps
    alt invalid or conflict
        API-->>UI: 400 / 409
    else valid
        API->>DB: Persist within relational transaction
        DB-->>API: Commit
        API-->>UI: Result
    end
```

ClinicClock normalizes time. Defaults are 60-minute duration, 30-minute grid and 30-minute lead time; configuration can override them. Pending and confirmed rows with an assigned doctor/time block the relevant window. Availability is bounded to 32 days. Refresh availability after a conflict rather than blindly retrying a mutation.

## Other workflows

| Workflow | Invariant | Reference |
|---|---|---|
| Pricing | Active catalogue records govern displayed values; RUB remains base currency | [Currency Studio](CURRENCY-STUDIO.md) |
| Reviews | Completed visit eligibility and moderation; safe rendering of user input | [API](en/API.md) |
| Privacy | Password-confirmed export; deletion requests need operator review, not automatic total erasure | [Privacy](PRIVACY_SELF_SERVICE.md) |
| Denta | SQL facts before generation, validated structured output and safe links | [ADR](DENTA_STREAMING_DECISION.md) |
| Studio | Separate educational workspace with fictional data | [Studio](DENTAL_STUDIO.md) |

Representative source: [AppointmentRequestController.cs](../Controllers/AppointmentRequestController.cs) · [AppointmentSchedulingService.cs](../Services/AppointmentSchedulingService.cs) · [AppointmentStatuses.cs](../Models/AppointmentStatuses.cs). Acceptance mapping: [test strategy](TEST_STRATEGY.md).
