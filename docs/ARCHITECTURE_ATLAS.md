# Architecture Atlas

[Documentation](README.md) · [Русский](ARCHITECTURE_ATLAS.ru.md)

Implementation snapshot, 2026-12-13, source ee4fb30. C4-oriented conceptual views; no claim of separate microservices or complete ERD.

## 1. System context

```mermaid
flowchart LR
    G[Visitor] --> DC[DentalClinic]
    P[Patient] --> DC
    A[Clinic staff] --> DC
    DC -->|Optional| AI[Gemini and ElevenLabs]
    DC -->|Display rates| FX[Currency source]
    DC --> DB[(SQL Server)]
    G -. Consent-aware .-> M[Map / route providers]
```

The application serves public discovery, booking, patient and administrator workflows. External providers are optional/configuration-dependent. Studio is browser-local, not an external clinical service.

## 2. Runtime containers

```mermaid
flowchart TB
    B[Browser: HTML CSS JS] -->|HTTPS JSON / SSE| APP[ASP.NET Core 10]
    APP -->|Static assets| B
    B <-->|SignalR| H[Notification hub in app]
    APP -->|EF Core| DB[(SQL Server)]
    APP --> JOB[Hosted services or protected maintenance routes]
    JOB --> DB
    APP --> AI[Optional AI / TTS]
    B --> ST[Studio: local WebGL and ML]
```

ASP.NET Core, hub and jobs are components of one deployment; the diagram does not imply separate microservices. Vercel maintenance differs from the configured Render hosted-service topology.

## 3. Booking components

```mermaid
flowchart LR
    UI[Patient / admin UI] --> C[AppointmentRequestController]
    UI --> SCHED[DoctorScheduleController]
    C --> P[AppointmentStatuses and ownership]
    C --> S[AppointmentSchedulingService]
    SCHED --> S
    S --> T[ClinicClock]
    C --> DB[(ApplicationDbContext)]
    S --> DB
    C --> N[NotificationService]
    N --> HUB[NotificationHub]
```

The same scheduling policy serves availability and mutation validation. Relational transaction and slot checks are distinct from the UI; see the booking recipe for concurrency limits.

## 4. Core relational model

```mermaid
erDiagram
    PATIENTS o|--o{ APPOINTMENT_REQUESTS : "nullable PatientId"
    DOCTORS o|--o{ APPOINTMENT_REQUESTS : "nullable DoctorId"
    PATIENTS ||--o{ REVIEWS : "PatientId"
    PATIENTS ||--o{ NOTIFICATIONS : "PatientId"
    PATIENTS o|--o{ CHAT_MESSAGE_LOGS : "nullable PatientId"
```

Only explicitly configured core FK relationships are shown; this is not the complete schema. Appointment and chat references use SET NULL; reviews and notifications cascade on patient deletion. Other tables and constraints are described in the data dictionary.

## 5. Trust boundaries

```mermaid
flowchart LR
    subgraph Untrusted
      B[Browser and input]
    end
    subgraph Application
      O[Origin and rate policy]
      J[Authentication]
      R[Role / ownership]
      V[DTO and domain validation]
      O --> J --> R --> V
    end
    B --> O
    V --> D[(SQL Server)]
    V --> E[Optional paid provider]
```

Logical security gates, not literal middleware ordering for every route. Never trust a client-supplied role or owner. Public routes have a different authorization contract; paid endpoints have further quota and payload policy.

## 6. Delivery and evidence

```mermaid
flowchart LR
    G[GitHub main] --> CI[CI: build and tests]
    G --> R[Render: configured auto-deploy]
    R --> D[(External SQL Server)]
    CI --> E[Release evidence]
    R --> S[Public smoke / screenshot workflow]
    S --> E
    G -. Alternative .-> V[Vercel configuration]
```

The Render blueprint configures automatic deployment; this is not a claim that CI gates every production deploy. Capture, smoke, CodeQL and full acceptance establish different evidence. Vercel Git-triggered deploy is paused in the current configuration.

## 7. Studio ML boundaries

```mermaid
flowchart LR
    H[28 synthetic booking days] --> O[OLS fit and holdout]
    O --> P[Forecast chart]
    S[Generated phantoms] --> T[Train MLP offline]
    T --> W[Saved weights]
    W --> I[Browser inference]
    S --> I
    A[Independent atlas art] --> G[Imaging gallery]
```

The atlas is not a labeled dataset or inference output. Forecast and segmentation use artificial data and do not establish clinical or operational accuracy.

## Source of truth

- [Program.cs](../Program.cs), [ApplicationDbContext.cs](../Data/ApplicationDbContext.cs)
- [Architecture](en/ARCHITECTURE.md), [Data dictionary](en/DATA_DICTIONARY.md)
- [Domain workflows](DOMAIN_WORKFLOWS.md), [Cookbook](cookbook/README.md)
- [Release evidence](FINAL_RELEASE.md), [Studio](DENTAL_STUDIO.md)
