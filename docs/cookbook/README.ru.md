# Инженерный Cookbook

[Документация](../README.ru.md) · [English](README.md)

Шесть практических решений из исходного кода DentalClinic. Каждый рецепт объясняет задачу, фактическую реализацию, проверку и ограничения. Это не готовые библиотеки и не заявление о прохождении всех тестов. Используйте отдельную тестовую среду.

| Рецепт | Исходная точка |
|---|---|
| [Предотвращение пересекающихся записей](booking-integrity.ru.md) | [AppointmentSchedulingService.cs](../../Services/AppointmentSchedulingService.cs) |
| [Cookie-сессии и проверка владельца](session-and-access.ru.md) | [JwtTokenService.cs](../../Services/JwtTokenService.cs) |
| [Надёжные уведомления и SignalR](durable-notifications.ru.md) | [NotificationService.cs](../../Services/NotificationService.cs) |
| [SQL-first ассистент с проверенным ответом](sql-first-ai.ru.md) | [DentaAssistantService.cs](../../Services/DentaAssistantService.cs) |
| [Распределённые квоты запросов](distributed-quota.ru.md) | [DistributedRequestQuotaService.cs](../../Services/DistributedRequestQuotaService.cs) |
| [Воспроизводимое клиентское ML](browser-ml.ru.md) | [bookingML.js](../../wwwroot/assets/js/studio/bookingML.js) |

[Архитектурный атлас](../ARCHITECTURE_ATLAS.ru.md)
