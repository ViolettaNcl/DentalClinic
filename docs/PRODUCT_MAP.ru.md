# Карта возможностей и исходного кода

[README](../README.ru.md) · [Документация](README.ru.md) · [English](PRODUCT_MAP.md)

Срез исходников: `d8d87aa`, 13.12.2026. Таблица связывает возможности с точками входа в код и руководствами. Наличие реализации не означает, что весь сценарий прошёл приёмку на опубликованном сайте.

| Область | Реализация | Исходники | Документация |
|---|---|---|---|
| Публичный сайт | Каталог, восемь страниц лечения, врачи, маршруты, отзывы и карты с учётом согласия. | [services.html](../wwwroot/pages/services.html) | [Подробнее](USER_GUIDE.md) |
| Каталог и валюты | Активные цены из БД, диапазоны, отображение RUB/USD/EUR/DZD, обработка устаревших курсов и миграция Fillings. | [Servicecontroller.cs](../Controllers/Servicecontroller.cs) | [Подробнее](CURRENCY-STUDIO.md) |
| Запись | Гостевые заявки и записи пациента, запись администратором по телефону, отмена/перенос владельцем, проверка расписания. | [AppointmentRequestController.cs](../Controllers/AppointmentRequestController.cs) | [Подробнее](USER_GUIDE.md) |
| Кабинет пациента | Регистрация, вход/выход, профиль, смена пароля, аватар, история записей и уведомления. | [AuthController.cs](../Controllers/AuthController.cs) | [Подробнее](USER_GUIDE.md) |
| Управление клиникой | CRM, врачи, расписание, услуги, отзывы, XLSX/печатные отчёты и управление доступом администраторов. | [Adminstatscontroller.cs](../Controllers/Adminstatscontroller.cs) | [Подробнее](ADMIN_GUIDE.md) |
| Denta | Сначала факты из SQL; опциональный Gemini, проверенный SSE-ответ, озвучка, проверка знаний и статистика. | [ChatController.cs](../Controllers/ChatController.cs) | [Подробнее](DENTA_STREAMING_DECISION.ru.md) |
| Приватность и аудит | Экспорт с подтверждением пароля, запросы доступа/исправления/удаления, отзыв ожидающего запроса, настройки рассылок и аудит. | [PrivacyRequestsController.cs](../Controllers/PrivacyRequestsController.cs) | [Подробнее](PRIVACY_SELF_SERVICE.md) |
| Диагностика | Health endpoints, диагностика администратора, проверка целостности БД, фоновые задачи и уведомления. | [SystemHealthController.cs](../Controllers/SystemHealthController.cs) | [Подробнее](DEPLOYMENT.md) |
| Учебные инструменты | Smile Meter и Dental Studio: послойные GLB, вымышленный паспорт, процедурный двойник, синтетический прогноз и сегментация фантомов. | [dental-studio.html](../wwwroot/pages/dental-studio.html) | [Подробнее](DENTAL_STUDIO.ru.md) |
| Безопасность | JWT-cookie, BCrypt, проверка ролей и владельца, origin, квоты, проверка загрузок и политики хранения. | [JwtTokenService.cs](../Services/JwtTokenService.cs) | [Подробнее](SECURITY.md) |

## Как устроен репозиторий

- `Controllers/` — HTTP API, проверка доступа и валидация.
- `Services/` — бизнес-правила, планирование, интеграции, политика безопасности.
- `Data/`, `Models/`, `Migrations/` — EF Core, данные и ограничения SQL.
- `BackgroundJobs/`, `Hubs/`, `HealthChecks/` — фоновые задачи, SignalR и диагностика.
- `wwwroot/` — публичный интерфейс, кабинеты, локализация и Studio.
- `DentalClinic.Tests/`, `tests/js/`, `tests/e2e/` — тестовые наборы.
- `.github/workflows/`, `render.yaml`, Dockerfile — сборка и развёртывание.

## Границы

Studio использует искусственные данные; она не предназначена для диагностики и не подключена к реальным медицинским записям. Валютная конвертация справочная, расчётная валюта остаётся RUB. Запрос удаления не означает автоматическое удаление всех данных. Интеграции Gemini/ElevenLabs и карты зависят от конфигурации и согласий. Текущие результаты проверок: [приёмка](FINAL_RELEASE.md). Условия коммерческой эксплуатации: [release gate](COMPLIANCE_RELEASE_GATE.md).
