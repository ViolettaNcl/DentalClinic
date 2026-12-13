# Распределённые квоты запросов

[Содержание](README.ru.md) · [English](distributed-quota.md)

## Задача
Лимитер процесса не гарантирует общий бюджет между репликами.

## Реализация
UTC округляется до минуты; строка определяется bucket и client key. SQL Server использует транзакционный эксклюзивный application lock даже до создания строки. Другие реляционные провайдеры — serializable; нереляционные тесты — локальный semaphore. ASP.NET Core rate limiter остаётся дополнительным барьером.

## Проверка
На отдельном SQL Server проверить конкурирующие запросы одного ключа, смену окна и сбой БД. InMemory не доказывает межсерверную сериализацию.

## Ограничения
Fixed-window допускает всплеск на границе окна; это не sliding window и не общий лимит расходов.

## Исходники и тесты

- [DistributedRequestQuotaService.cs](../../Services/DistributedRequestQuotaService.cs)
- [PaidApiQuotaPolicy.cs](../../Services/PaidApiQuotaPolicy.cs)
- [PaidApiUsageWindow.cs](../../Models/PaidApiUsageWindow.cs)
- [ApplicationDbContext.cs](../../Data/ApplicationDbContext.cs)

- [DistributedPaidApiQuotaTests.cs](../../DentalClinic.Tests/Unit/DistributedPaidApiQuotaTests.cs)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
