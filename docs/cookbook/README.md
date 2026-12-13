# Engineering Cookbook

[Documentation](../README.md) · [Русский](README.ru.md)

Six reusable patterns drawn from DentalClinic source. Each recipe explains a concrete problem, implemented design, verification and limitations. These are not standalone libraries or a claim that all tests pass. Use an isolated test environment.

| Recipe | Source entry point |
|---|---|
| [Prevent overlapping appointments](booking-integrity.md) | [AppointmentSchedulingService.cs](../../Services/AppointmentSchedulingService.cs) |
| [Cookie sessions and resource ownership](session-and-access.md) | [JwtTokenService.cs](../../Services/JwtTokenService.cs) |
| [Durable notifications with best-effort SignalR](durable-notifications.md) | [NotificationService.cs](../../Services/NotificationService.cs) |
| [SQL-first assistant with validated output](sql-first-ai.md) | [DentaAssistantService.cs](../../Services/DentaAssistantService.cs) |
| [Cross-instance fixed-window request quotas](distributed-quota.md) | [DistributedRequestQuotaService.cs](../../Services/DistributedRequestQuotaService.cs) |
| [Reproducible browser-side booking ML](browser-ml.md) | [bookingML.js](../../wwwroot/assets/js/studio/bookingML.js) |

[Architecture atlas](../ARCHITECTURE_ATLAS.md)
