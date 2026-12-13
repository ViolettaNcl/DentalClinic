# Стратегия тестирования и доказательства качества

[README](../README.ru.md) · [English](TEST_STRATEGY.md) · [QA checklist](QA_CHECKLIST.md)

## 1. Цель и состояние

Проверяем наблюдаемое поведение, правила предметной области, границы доступа, целостность данных и пользовательские сценарии. Наличие теста не означает, что он прошёл; успешный smoke не равнозначен полной приёмке.

Срез исходников: `b092a91`, 13.12.2026. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49144081707): сборка, контейнер, обнаружение миграций и .NET-этап успешны; JavaScript **286/290**, 4 ошибки. Это результат конкретного запуска, не процент покрытия.

Проверенное исправление: head PR #209 `7f60242`, [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656783): **518/518 .NET**, **297/297 JS**; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656775) и [портал документации](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656756) прошли. Отдельный браузерный тест рендера отзывов добавлен, но указанными workflow не запускался. Полная SQL Server и браузерная приёмка развёрнутого приложения остаются отдельными проверками.

Дополнительные результаты: [локальная браузерная регрессия №49158223012](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012), 8/8: отдельный тест отзывов, шесть сценариев цен на восьми страницах и изоляция. См. [браузерную лабораторию](LOCAL_BROWSER_REGRESSION.ru.md) и [Research Lab](RESEARCH_LAB.ru.md). Это не замена SQL и авторизованной приёмки.

Реляционные результаты: [SQL Server Lab №49162607011](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011) — 10/10 SQL-тестов, 36 реальных HTTP-запросов и 360 измерений. [SQL Lab](SQL_SERVER_LAB.ru.md) подтверждает проверенные миграции, ограничения и конкурентные сценарии на синтетической базе, не production-схему или полноценный авторизованный браузер.

## 2. Уровни (исторический срез файлов)

| Набор | Файлов в срезе | Что проверяет |
|---|---:|---|
| xUnit Unit | 59 | Политики, сервисы, модели и инварианты |
| xUnit Integration | 27 | HTTP, авторизация, сценарии через тестовый хост |
| Live provider | 1 | Опциональная проверка провайдера, не обычная приёмка |
| Node | 77 | JS-логика и контракты исходников |
| Playwright | 13 | Браузерные сценарии Chromium/Pixel 7 |

Количество файлов не равно количеству тестов. EF InMemory не доказывает транзакции, ограничения и блокировки реального SQL Server.

## 3. Матрица рисков и проверок

| Область | Ожидаемое поведение | Репрезентативные тесты |
|---|---|---|
| Сессия и владелец | Чужая роль/владелец отклоняются; отозванный токен недействителен; сбой БД отличается от выхода. | [AuthControllerTests.cs](../DentalClinic.Tests/Integration/AuthControllerTests.cs) · [DatabaseFailureSemanticsTests.cs](../DentalClinic.Tests/Unit/DatabaseFailureSemanticsTests.cs) · [sessionTermination.test.js](../tests/js/sessionTermination.test.js) |
| Целостность записи | Отклонение пересечения, недопустимого перехода и чужой записи; подтверждение с врачом и временем. Гонки отдельно на SQL Server. | [AppointmentSchedulingGuardTests.cs](../DentalClinic.Tests/Integration/AppointmentSchedulingGuardTests.cs) · [AppointmentStatusesTests.cs](../DentalClinic.Tests/Unit/AppointmentStatusesTests.cs) · [AdminAppointmentUpdateIntegrityTests.cs](../DentalClinic.Tests/Integration/AdminAppointmentUpdateIntegrityTests.cs) |
| Каталог и цены | Только активные позиции публичны; Fillings добавляется без перезаписи; конвертация справочная. | [ServiceCatalogIntegrityTests.cs](../DentalClinic.Tests/Integration/ServiceCatalogIntegrityTests.cs) · [DbSeederConcurrencyTests.cs](../DentalClinic.Tests/Unit/DbSeederConcurrencyTests.cs) · [serviceDetailPricing.test.js](../tests/js/serviceDetailPricing.test.js) · [fillings-prices.spec.js](../tests/e2e/fillings-prices.spec.js) |
| Отзывы и уведомления | Право после завершённого визита, безопасный рендер, порядок фиксации модерации и ограниченные выборки. | [ReviewControllerValidationTests.cs](../DentalClinic.Tests/Integration/ReviewControllerValidationTests.cs) · [ReviewNotificationCommitOrderTests.cs](../DentalClinic.Tests/Unit/ReviewNotificationCommitOrderTests.cs) · [reviewAttributeSafety.test.js](../tests/js/reviewAttributeSafety.test.js) |
| Denta и платные интеграции | Типизированный ответ, безопасные ссылки, фильтры, origin и квоты; без утверждений о клинической точности. | [DentaStructuredSseContractTests.cs](../DentalClinic.Tests/Unit/DentaStructuredSseContractTests.cs) · [DentaRegressionMatrixTests.cs](../DentalClinic.Tests/Unit/DentaRegressionMatrixTests.cs) · [DistributedPaidApiQuotaTests.cs](../DentalClinic.Tests/Unit/DistributedPaidApiQuotaTests.cs) |
| Приватность и доступ | Только собственные экспорт/запрос, проверка полномочий администратора и ограниченный аудит. | [PrivacySelfServiceTests.cs](../DentalClinic.Tests/Integration/PrivacySelfServiceTests.cs) · [AdminAccessControllerTests.cs](../DentalClinic.Tests/Integration/AdminAccessControllerTests.cs) · [ComplianceAuditTests.cs](../DentalClinic.Tests/Integration/ComplianceAuditTests.cs) |
| UI и локализация | Паритет переводов, RTL, публичная доступность, изображения и адаптив. | [i18nParity.test.js](../tests/js/i18nParity.test.js) · [publicImageIntegrity.test.js](../tests/js/publicImageIntegrity.test.js) · [compliance-accessibility.spec.js](../tests/e2e/compliance-accessibility.spec.js) · [production.spec.js](../tests/e2e/production.spec.js) |
| Studio | FDI, воспроизводимые синтетические модели, WebGL, диалог и разделение атласа. | [dentalAnatomyViewer.test.js](../tests/js/dentalAnatomyViewer.test.js) · [dentalBookingML.test.js](../tests/js/dentalBookingML.test.js) · [dentalVisionNeural.test.js](../tests/js/dentalVisionNeural.test.js) · [dental-studio-preview.spec.js](../tests/e2e/dental-studio-preview.spec.js) |
| Обслуживание и диагностика | Идемпотентность напоминаний, ограниченный доступ к диагностике, health и отсутствие автопочинки. | [MaintenanceReminderIdempotencyTests.cs](../DentalClinic.Tests/Integration/MaintenanceReminderIdempotencyTests.cs) · [SystemHealthAccessTests.cs](../DentalClinic.Tests/Integration/SystemHealthAccessTests.cs) · [HealthEndpointTests.cs](../DentalClinic.Tests/Integration/HealthEndpointTests.cs) |

## 4. Воспроизведение

Сначала настройте тестовую среду по [руководству](DEVELOPER_GUIDE.md). Не запускайте изменяющие данные тесты на реальной клинике.

```bash
dotnet restore DentalClinic.Tests/DentalClinic.Tests.csproj
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj -c Release
npm install
npm run test:js
npx playwright install chromium
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

PowerShell: `$env:BASE_URL='http://localhost:5192'`, `$env:DC_STUDIO_PREVIEW='1'`, затем команда Playwright. По умолчанию E2E используют публичный Render; часть проверок ожидает канонический публичный URL. Для диагностики запускайте конкретный spec. Трейсы сохраняются при падении; проверяйте их на секреты до публикации.

## 5. Исторические регрессии

В указанном CI упали четыре контракта:

- Происхождение публичных изображений: сверить реальный хеш и лицензии, не подменять доказательства.
- Doctors: проверить согласованные исходники и фактическую композицию баннеров.
- Review renderer: проверить экранирование атрибутов и пользовательский ввод, не ослаблять проверку ради зелёного CI.
- Pricing: проверить выравнивание заголовков, цен и кнопок на пяти языках.

Сначала воспроизвести, затем исправить причину и выполнить целевой тест, полный JS и CI. Причины четырёх падений исправлены в PR #209; результаты нового CI приведены выше.

## 6. Релизный барьер

- SQL Server: свежая БД, обновление тестовой копии, параллельные заявки, миграция Fillings, восстановление из резервной копии.
- Браузер: 320–1920px, пять языков, RTL, клавиатура, отказ WebGL и провайдера, медленная сеть.
- Синтетические аккаунты: отдельные пациент, администратор, суперадминистратор; позитивные и отрицательные сценарии доступа.
- Зафиксировать SHA, среду, время, команды, результаты и артефакты без персональных данных.

Статус и исключения — [FINAL_RELEASE](FINAL_RELEASE.md). Нет заявленного процента покрытия или клинической валидации.

## Исправление регрессионных проверок

Реестр сверён с 270 Git-объектами; 54 новых пути отмечены unverified. Команда `npm run assets:sync` синхронизирует реестр, `npm run assets:check` проверяет его без записи. При замене файла прежнее подтверждение лицензии не переносится. Тесты Doctors и цен обновлены под фактическую emerald-композицию и CSS Subgrid, экранирование отзывов перенесено в сам рендерер. Добавлен браузерный сценарий с вымышленным отзывом и моками API. Результаты CI и проверки портала приведены в начале документа; отдельная браузерная приёмка рендера отзывов требуется дополнительно.
