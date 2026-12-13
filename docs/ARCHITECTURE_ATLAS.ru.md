# Архитектурный атлас

[Документация](README.ru.md) · [English](ARCHITECTURE_ATLAS.md)

Срез реализации на 13.12.2026, источник ee4fb30. Диаграммы C4-ориентированные, концептуальные; не заявляют наличие отдельных микросервисов или полноту ERD.

## 1. Контекст системы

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

Система обслуживает публичные страницы, запись, пациента и администратора. Внешние провайдеры зависят от конфигурации и согласий. Studio работает в браузере.

## 2. Контейнеры исполнения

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

ASP.NET Core, hub и фоновые задачи входят в единое приложение, не микросервисы. Vercel maintenance отличается от Render hosted services.

## 3. Компоненты записи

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

Одна политика используется для доступности и изменений. Транзакция и проверка слотов находятся на сервере; ограничения конкурентности — в рецепте записи.

## 4. Основная реляционная модель

```mermaid
erDiagram
    PATIENTS o|--o{ APPOINTMENT_REQUESTS : "nullable PatientId"
    DOCTORS o|--o{ APPOINTMENT_REQUESTS : "nullable DoctorId"
    PATIENTS ||--o{ REVIEWS : "PatientId"
    PATIENTS ||--o{ NOTIFICATIONS : "PatientId"
    PATIENTS o|--o{ CHAT_MESSAGE_LOGS : "nullable PatientId"
```

Показаны только основные явно настроенные FK, не вся схема. Для записей/чатов SET NULL, отзывов/уведомлений CASCADE. Остальные таблицы и ограничения — в словаре данных.

## 5. Границы доверия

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

Логические барьеры, не буквальный порядок middleware для каждого маршрута. Роль и владелец не берутся на доверии из клиента. Публичные маршруты имеют отдельные правила.

## 6. Развёртывание и доказательства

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

Render Blueprint задаёт автодеплой, но это не значит, что CI блокирует каждый релиз. Capture, smoke, CodeQL и полная приёмка подтверждают разные вещи. Git-деплой Vercel приостановлен.

## 7. Границы Studio ML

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

Атлас не является выборкой или результатом инференса. Прогноз и сегментация используют искусственные данные, не доказывают клиническую точность.

## Связанные источники

- [Program.cs](../Program.cs), [ApplicationDbContext.cs](../Data/ApplicationDbContext.cs)
- [Архитектура](ARCHITECTURE.md), [Словарь данных](DATA_DICTIONARY.md)
- [Бизнес-процессы](DOMAIN_WORKFLOWS.ru.md), [Cookbook](cookbook/README.ru.md)
- [Приёмка](FINAL_RELEASE.md), [Studio](DENTAL_STUDIO.ru.md)
