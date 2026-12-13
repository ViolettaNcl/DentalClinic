# Product capabilities and source map

[Project README](../README.md) · [Documentation](README.md) · [Русский](PRODUCT_MAP.ru.md)

Source baseline: `d8d87aa`, 2026-12-13. This inventory connects user-facing capabilities to representative source entry points and maintained guides. Source implementation is not equivalent to full deployed acceptance.

| Area | Implemented capability | Source | Guide |
|---|---|---|---|
| Public experience | Service discovery, eight treatment pages, doctors, contact routing, review display and consent-aware maps. | [services.html](../wwwroot/pages/services.html) | [Reference](en/USER_GUIDE.md) |
| Catalogue and currency | Active database prices, reference price ranges, display-only conversion (RUB/USD/EUR/DZD), stale rate handling and guarded Fillings migration. | [Servicecontroller.cs](../Controllers/Servicecontroller.cs) | [Reference](CURRENCY-STUDIO.md) |
| Booking | Guest and patient requests, admin phone booking, ownership-based cancellation/rescheduling and schedule checks. | [AppointmentRequestController.cs](../Controllers/AppointmentRequestController.cs) | [Reference](en/USER_GUIDE.md) |
| Patient account | Registration, login/logout, profile, password change, avatar, appointment history and notifications. | [AuthController.cs](../Controllers/AuthController.cs) | [Reference](en/USER_GUIDE.md) |
| Clinic administration | Appointment CRM, doctors, schedules, services, reviews, XLSX/printable analytics and administrator access management. | [Adminstatscontroller.cs](../Controllers/Adminstatscontroller.cs) | [Reference](en/ADMIN_GUIDE.md) |
| Denta | SQL-backed clinic answers first; optional Gemini, validated typed SSE response, optional TTS, knowledge review and admin usage statistics. | [ChatController.cs](../Controllers/ChatController.cs) | [Reference](DENTA_STREAMING_DECISION.md) |
| Privacy and governance | Password-confirmed patient export, access/correction/deletion request workflow, withdrawal of pending requests, marketing preferences and administrative audit. | [PrivacyRequestsController.cs](../Controllers/PrivacyRequestsController.cs) | [Reference](PRIVACY_SELF_SERVICE.md) |
| Operational health | Health endpoints, admin system diagnostics, database integrity checks, background maintenance and notification workflows. | [SystemHealthController.cs](../Controllers/SystemHealthController.cs) | [Reference](en/DEPLOYMENT.md) |
| Educational tools | Existing Smile Meter and Dental Studio with representative layered GLBs, fictional passport, procedural twin, synthetic forecast and phantom segmentation. | [dental-studio.html](../wwwroot/pages/dental-studio.html) | [Reference](DENTAL_STUDIO.md) |
| Security | JWT-cookie sessions, BCrypt, role and ownership gates, origin restrictions, request quotas, upload validation and retention policies. | [JwtTokenService.cs](../Services/JwtTokenService.cs) | [Reference](en/SECURITY.md) | 

## Repository layout

- `Controllers/` — HTTP endpoints, access checks and validation.
- `Services/` — domain policies, scheduling, integrations and security.
- `Data/`, `Models/`, `Migrations/` — EF Core, data and SQL constraints.
- `BackgroundJobs/`, `Hubs/`, `HealthChecks/` — background jobs, SignalR and health checks.
- `wwwroot/` — public UI, portals, localization and Studio.
- `DentalClinic.Tests/`, `tests/js/`, `tests/e2e/` — automated suites.
- `.github/workflows/`, `render.yaml`, Dockerfile — build and delivery.

## Boundaries

Studio uses synthetic data and is neither diagnostic nor connected to real clinical records. Currency conversion is indicative; RUB remains the underlying currency. A deletion request does not automatically erase all data. Gemini/ElevenLabs and maps depend on configuration and consent. See [release evidence](FINAL_RELEASE.md) and the separate [commercial release gate](COMPLIANCE_RELEASE_GATE.md).
