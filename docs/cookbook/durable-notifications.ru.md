# Надёжные уведомления и SignalR

[Содержание](README.ru.md) · [English](durable-notifications.md)

## Задача
При отключении соединения realtime-событие теряется; отправка до commit может сообщить о незафиксированном состоянии.

## Реализация
Сначала запись уведомления в SQL и commit основной транзакции, затем best-effort SignalR. Группы определяются сервером по аутентифицированным claims. Ошибка необязательного уведомления после commit не превращает автоматически уже успешную операцию в HTTP-ошибку. Фильтрованный уникальный idempotency key защищает повторные фоновые задачи.

## Проверка
Отключить синтетический браузер, выполнить тестовое действие, переподключиться и перечитать уведомления через API. Проверить изоляцию групп и повторный запуск напоминаний.

## Ограничения
SignalR не гарантирует exactly-once. Источник долговечного состояния — SQL; межсерверная доставка требует отдельной проверки.

## Исходники и тесты

- [NotificationService.cs](../../Services/NotificationService.cs)
- [NotificationHub.cs](../../Hubs/NotificationHub.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)
- [AppointmentMaintenanceService.cs](../../Services/AppointmentMaintenanceService.cs)

- [ReviewNotificationCommitOrderTests.cs](../../DentalClinic.Tests/Unit/ReviewNotificationCommitOrderTests.cs)
- [MaintenanceReminderIdempotencyTests.cs](../../DentalClinic.Tests/Integration/MaintenanceReminderIdempotencyTests.cs)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
