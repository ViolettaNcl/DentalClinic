# Бизнес-процессы и инварианты

[README](../README.ru.md) · [English](DOMAIN_WORKFLOWS.md) · [API](API.md)

## Роли и границы

| Роль | Возможности | Не допускается |
|---|---|---|
| Гость | Каталог, врачи, публичные отзывы, заявка, Denta | Чужие данные, админ-операции |
| Пациент | Свой профиль, записи, отзывы, уведомления, запросы приватности | Доступ к чужим записям, админ-подтверждение |
| Администратор | Заявки, расписание, каталог, модерация, аналитика | Самовольное повышение привилегий |
| Суперадминистратор | Управление доступом, аудит, системная диагностика и проверка знаний | Обход правил доступа или автоматическая клиническая оценка |

Авторизация проверяется сервером, а не только видимостью элементов интерфейса.

## Запись

Гостевая/обычная заявка создаётся в pending. Администратор может оформить телефонную запись как confirmed. Подтверждение требует врача и времени. Пациент может отменить или перенести собственную pending-заявку; для confirmed необходимо связаться с клиникой. Завершённая запись терминальна. Повтор того же состояния допускается моделью, но не означает автоматического повторного уведомления.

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

Время нормализуется ClinicClock. По умолчанию длительность 60 минут, шаг 30 минут, минимальный lead time 30 минут; конфигурация может изменить значения. Pending и confirmed блокируют назначенный интервал врача. Календарь доступности ограничен 32 днями. При конфликте обновите доступность, не повторяйте слепо изменяющий запрос.

## Остальные сценарии

| Сценарий | Основное правило | Источник |
|---|---|---|
| Цены | Активные записи каталога управляют отображением; RUB — базовая валюта | [Currency Studio](CURRENCY-STUDIO.md) |
| Отзывы | Публикация зависит от завершённого визита и модерации; проверяется экранирование | [API](API.md) |
| Приватность | Экспорт подтверждается паролем; запрос удаления рассматривается оператором, а не удаляет автоматически все данные | [Privacy](PRIVACY_SELF_SERVICE.md) |
| Denta | SQL-факты до генерации, проверенный структурированный ответ и безопасные ссылки | [ADR](DENTA_STREAMING_DECISION.ru.md) |
| Studio | Отдельная учебная среда с вымышленными данными | [Studio](DENTAL_STUDIO.ru.md) |

Точки входа в исходники: [AppointmentRequestController.cs](../Controllers/AppointmentRequestController.cs) · [AppointmentSchedulingService.cs](../Services/AppointmentSchedulingService.cs) · [AppointmentStatuses.cs](../Models/AppointmentStatuses.cs). Матрица приёмки: [тестирование](TEST_STRATEGY.ru.md).
