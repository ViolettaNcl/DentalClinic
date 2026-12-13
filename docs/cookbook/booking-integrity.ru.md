# Предотвращение пересекающихся записей

[Содержание](README.ru.md) · [English](booking-integrity.md)

## Задача
Два запроса могут одновременно увидеть свободное время. Клиентской проверки недостаточно.

## Реализация
ClinicClock нормализует время; один сервис вычисляет доступность и проверяет изменение записи. Pending/confirmed с врачом и временем блокируют интервал. Cancelled/completed — нет. По умолчанию длительность 60 минут, шаг 30 минут и минимальный lead time 30 минут. Контроллер проверяет владельца, переход состояния и использует serializable-транзакцию для реляционной БД. Индекс по врачу, дате и статусу поддерживает поиск.

```csharp
// Упрощённое правило пересечения:
bool overlaps = existingStart < proposedEnd && proposedStart < existingEnd;
// Соседние интервалы не пересекаются.
```

## Проверка
На отдельной SQL Server БД одновременно отправить пересекающиеся запросы, проверить зафиксированные строки, границы интервалов и полномочия. InMemory не доказывает блокировки SQL.

## Компромисс
Транзакции могут конфликтовать. При неопределённом исходе перечитать доступность, не повторять изменение вслепую. Нагрузочная ёмкость не измерена.

## Исходники и тесты

- [AppointmentSchedulingService.cs](../../Services/AppointmentSchedulingService.cs)
- [AppointmentStatuses.cs](../../Models/AppointmentStatuses.cs)
- [AppointmentRequestController.cs](../../Controllers/AppointmentRequestController.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)

- [AppointmentSchedulingGuardTests.cs](../../DentalClinic.Tests/Integration/AppointmentSchedulingGuardTests.cs)
- [AppointmentStatusesTests.cs](../../DentalClinic.Tests/Unit/AppointmentStatusesTests.cs)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
