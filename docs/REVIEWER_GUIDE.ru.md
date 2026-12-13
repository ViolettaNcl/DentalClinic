# Маршрут знакомства с проектом

[README](../README.ru.md) · [English](REVIEWER_GUIDE.md) · [Кейс (EN)](CASE_STUDY.md)

## За 5 минут

Открыть [демо](https://dental-clinic-vjux.onrender.com/) (возможен cold start), посмотреть каталог и цены, врачей, мобильную версию, [Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html). Не вводить реальные данные. [Showcase](showcase/README.md) — реальные публичные скриншоты.

## За 15 минут

Изучить [карту возможностей](PRODUCT_MAP.ru.md), [архитектуру](ARCHITECTURE.md), [бизнес-процессы](DOMAIN_WORKFLOWS.ru.md) и [решения](ENGINEERING_DECISIONS.ru.md). В исходниках начать с Program.cs, AppointmentRequestController, AppointmentSchedulingService и DentaAssistantService.

## Локальная техническая проверка

[Настройка](DEVELOPER_GUIDE.md) · [Стратегия тестирования](TEST_STRATEGY.ru.md). Создать отдельную тестовую БД. Администратор по умолчанию не создаётся; доступ настраивает оператор. Не искать и не использовать реальные учётные записи. Для проверки прав нужны синтетические аккаунты с разными ролями.

## Что важно оценить

Не только количество технологий, но и целостность записи, границы доступа, SQL-first Denta, обработку отказов, миграции, локализацию, проверяемость ML и честные ограничения. [Приёмка](FINAL_RELEASE.md) отделяет реализованный код от фактически проверенного деплоя.
