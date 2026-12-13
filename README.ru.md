<div align="center">

<img src="docs/assets/readme-hero-ru.svg" alt="DentalClinic — портфолио-платформа стоматологической клиники" width="100%">

<p>
  <strong>Портфолио-платформа стоматологической клиники с продуктовой архитектурой.</strong><br>
  <sub>Онлайн-запись · CRM заявок · уведомления в реальном времени · защищённые сессии · маршрут на странице · AI-ассистент · WebGL · ML · 5 языков</sub>
</p>

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/English-13B39B?style=for-the-badge" alt="English"></a>
  <a href="README.ru.md"><img src="https://img.shields.io/badge/Русский-0A8A77?style=for-the-badge" alt="Русский"></a>
</p>

<p>
  <a href="https://dental-clinic-vjux.onrender.com/"><img src="https://img.shields.io/badge/Демо-13B39B?style=for-the-badge&logo=render&logoColor=white" alt="Демо"></a>
  <a href="docs/README.ru.md"><img src="https://img.shields.io/badge/Документация-0A8A77?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Документация"></a>
  <a href="docs/ARCHITECTURE.md"><img src="https://img.shields.io/badge/Архитектура-0A534A?style=for-the-badge&logo=diagramsdotnet&logoColor=white" alt="Архитектура"></a>
  <a href="docs/API.md"><img src="https://img.shields.io/badge/API-FFB672?style=for-the-badge&logo=swagger&logoColor=111111" alt="API"></a>
  <a href="docs/SECURITY.md"><img src="https://img.shields.io/badge/Безопасность-111827?style=for-the-badge&logo=letsencrypt&logoColor=white" alt="Безопасность"></a>
</p>

<p>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/e2e.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/e2e.yml/badge.svg" alt="Production E2E"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/production-smoke.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/production-smoke.yml/badge.svg" alt="Production smoke"></a>
  <img src="https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet" alt=".NET 10">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2ea44f.svg" alt="Лицензия MIT"></a>
</p>

<p>
  <a href="#showcase">Витрина</a> ·
  <a href="#features">Возможности</a> ·
  <a href="#whats-new">Что нового</a> ·
  <a href="#architecture">Архитектура</a> ·
  <a href="#quality">Качество</a> ·
  <a href="#quick-start">Быстрый старт</a> ·
  <a href="docs/CASE_STUDY.md">Кейс</a> ·
  <a href="#documentation">Документация</a>
</p>

</div>

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

<a id="showcase"></a>
## Витрина

<!-- showcase:start -->
<p align="center">
  <img src="docs/showcase/showcase.svg" alt="Актуальная анимированная витрина DentalClinic на компьютере и смартфоне" width="100%">
</p>

<p align="center"><sub>Реальные кадры Render от 13.12.2026: 8 сцен, 22 скриншота в галерее, английский интерфейс.</sub></p>

<p align="center"><a href="docs/showcase/README.md">Все скриншоты</a> · <a href="docs/CASE_STUDY.md">Portfolio Case Study</a> · <a href="docs/showcase/manifest.json">Манифест съёмки</a></p>
<!-- showcase:end -->

## О проекте

DentalClinic объединяет публичный сайт, запись пациентов и управление клиникой в одном приложении ASP.NET Core. Проект демонстрирует полный цикл разработки: от бизнес-правил и защиты данных до интерактивного интерфейса и развёртывания. Сайт предназначен для демонстрации; не вводите реальные персональные и медицинские данные. Правовые и технические модули не подтверждают готовность к медицинской практике. См. [финальную приёмку и ограничения](docs/FINAL_RELEASE.md) и [условия коммерческого запуска](docs/COMPLIANCE_RELEASE_GATE.md).

**С чего начать:** [интерактивный обзор](docs/PRODUCT_TOUR.ru.md) · [маршрут знакомства за 5/15 минут](docs/REVIEWER_GUIDE.ru.md) · [карта возможностей](docs/PRODUCT_MAP.ru.md) · [бизнес-процессы](docs/DOMAIN_WORKFLOWS.ru.md).

<a id="features"></a>
## Возможности

<table>
<tr>
<td width="33%" valign="top">

### Публичный сайт

- Каталог услуг и ориентировочные цены из БД
- Отображение цен в RUB, USD, EUR и DZD
- Профили врачей, гостевые заявки и маршруты на странице
- Отзывы, перевод и пять языков, включая арабский RTL

</td>
<td width="33%" valign="top">

### Кабинет пациента

- Регистрация, защищённые сессии и управление профилем
- История записей, перенос и отмена
- Отзывы после визита и уведомления в реальном времени
- Экспорт данных с подтверждением пароля, запросы приватности и настройки рассылок

</td>
<td width="33%" valign="top">

### Управление клиникой

- CRM заявок, запись по телефону и расписание с учётом доступности
- Управление врачами, услугами и модерация отзывов
- Аналитика, XLSX и печатные отчёты
- Доступ администраторов, проверка базы знаний, аудит и диагностика

</td>
</tr>
<tr>
<td valign="top">

### Ассистент Denta

- Сначала факты из SQL, затем опциональная генерация Gemini
- Проверенные структурированные ответы, SSE и переход к записи
- Опциональная озвучка ElevenLabs и статистика диалогов

</td>
<td valign="top">

### Безопасность и приватность

- HttpOnly JWT-cookie, отзыв токенов, проверка ролей и владельца
- Проверка origin, rate limits и SQL-квоты
- Очередь запросов приватности, согласия, хранение и аудит

</td>
<td valign="top">

### Интерактивный интерфейс

- Адаптивность, клавиатурная навигация и reduced motion
- Локализация и нативные диалоги
- Dental Studio: клиентское 3D, учебные визуализации и синтетическое ML

</td>
</tr>
</table>

[Карта возможностей](docs/PRODUCT_MAP.ru.md) · [Руководство пользователя](docs/USER_GUIDE.md) · [Руководство администратора](docs/ADMIN_GUIDE.md)

<a id="whats-new"></a>
## Что нового

Последнее расширение — **[Dental Studio](docs/DENTAL_STUDIO.ru.md)**: учебная студия с послойной анатомией зубов, вымышленным паспортом, существующим Smile Meter, цифровым двойником клиники, прогнозом записей и экспериментом сегментации. Three.js и ML-модели работают локально; данные и метрики синтетические.

Недостающие ориентировочные цены Fillings добавлены через защищённую миграцию БД с сохранением существующих настроек администратора. [Миграция цен](docs/DENTAL_STUDIO_FILLINGS_FIX.md).

[Открыть Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Кейс (EN)](docs/CASE_STUDY.md) · [Журнал изменений](CHANGELOG.md)

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

<a id="architecture"></a>
## Архитектура

<p align="center">
  <img src="docs/assets/readme-architecture-ru.svg" alt="Анимированная схема: браузер, модульный монолит ASP.NET Core 10, SQL Server, SignalR, Gemini, ElevenLabs, Яндекс.Карты и Vercel Cron" width="100%">
</p>

Один развёртываемый **модульный монолит на ASP.NET Core 10** отвечает за статический фронтенд, REST API, SignalR, фоновые процессы и доступ к данным. Контроллеры решают HTTP-задачи, доменные сервисы — бизнес-правила, а ограничения SQL служат последним рубежом: ни один слой не является единственной защитой.

<details>
<summary><strong>Поток запроса и сессии (Mermaid)</strong></summary>

```mermaid
sequenceDiagram
    participant B as Браузер
    participant A as ASP.NET Core
    participant C as Кеш токенов
    participant D as SQL Server
    B->>A: POST /api/auth/login
    A->>D: Учётная запись + BCrypt-хеш
    A-->>B: Set-Cookie dc_auth (HttpOnly, SameSite=Strict)
    B->>A: GET /api/... (cookie)
    A->>C: jti отозван? версия в кеше?
    alt промах кеша
        A->>D: Текущая версия токена
        D-->>A: версия
    end
    A-->>B: 200 данные · 401 отозван · 503 повтор при медленной БД
```

</details>

Подробнее: [руководство по архитектуре](docs/ARCHITECTURE.md) — границы доверия, потоки запросов и ключевые решения.

## Технологии

| Слой | Стек |
|---|---|
| **Backend** | ![C#](https://img.shields.io/badge/C%23-239120?logo=csharp&logoColor=white) ![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core_10-512BD4?logo=dotnet&logoColor=white) ![SignalR](https://img.shields.io/badge/SignalR-0A534A) ![Hosted services](https://img.shields.io/badge/Hosted_services-0A8A77) |
| **Данные** | ![EF Core](https://img.shields.io/badge/EF_Core_10-512BD4?logo=dotnet&logoColor=white) ![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?logo=microsoftsqlserver&logoColor=white) ![Migrations](https://img.shields.io/badge/Code--first_migrations-0A534A) |
| **Безопасность** | ![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white) ![BCrypt](https://img.shields.io/badge/BCrypt-0A8A77) ![CodeQL](https://img.shields.io/badge/CodeQL-2F363D?logo=github&logoColor=white) |
| **Frontend** | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/ES_modules-F7DF1E?logo=javascript&logoColor=111) ![i18n](https://img.shields.io/badge/i18n-5_языков_·_RTL-13B39B) |
| **3D / ML** | ![Three.js](https://img.shields.io/badge/Three.js-WebGL-13B39B?logo=threedotjs&logoColor=white) ![GLB](https://img.shields.io/badge/GLB-Meshopt-0A534A) ![OLS](https://img.shields.io/badge/ML-OLS-FFB672) ![MLP](https://img.shields.io/badge/Neural_network-MLP-0A8A77) |
| **Интеграции** | ![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?logo=googlegemini&logoColor=white) ![ElevenLabs](https://img.shields.io/badge/ElevenLabs-000000) ![Yandex Maps](https://img.shields.io/badge/Яндекс.Карты-FC3F1D) |
| **Поставка** | ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=111) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white) ![GHCR](https://img.shields.io/badge/GHCR-181717?logo=github&logoColor=white) |
| **Тесты** | ![xUnit](https://img.shields.io/badge/xUnit-512BD4) ![Node test runner](https://img.shields.io/badge/node:test-339933?logo=nodedotjs&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white) ![axe-core](https://img.shields.io/badge/axe--core-663399) |

<a id="quality"></a>
## Контроль качества

> Проверенный head PR #216 `c957848`: [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158224569) — сборка приложения и контейнера, обнаружение миграций, **518/518 .NET** и **306/306 JS** тестов успешны; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222917), [портал](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222868), [локальный браузер 8/8](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012) и [воспроизведение исследования](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222898) прошли. Проверки не подтверждают фактический деплой, применение миграций SQL Server и полную клиническую приёмку. [Результаты и ограничения](docs/FINAL_RELEASE.md).

> Отдельный [SQL Server Lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011) на head PR #217 `7c935e3`: **10/10 SQL-тестов**, 36 реальных локальных HTTP-запросов сценариев и 360 измеренных запросов без ошибок. [Методика и результаты](docs/SQL_SERVER_LAB.ru.md). Это не приёмка production или клиники.

| Workflow | Что проверяет |
|---|---|
| **CI** | Release-сборку, JS и .NET-тесты |
| **Production E2E** | Здоровье, канонические URL, доступность (axe), языки и RTL, горизонтальную прокрутку, чат — на десктопе и телефоне |
| **CodeQL** | Статический анализ безопасности C# и JavaScript |
| **Production smoke** | Плановые проверки здоровья и публичных страниц живого сайта |
| **Portfolio showcase** | Браузерные скриншоты, сверка исходников и публикация витрины |
| **CD** | Тестовый барьер, публикацию образа в GHCR, опциональную доставку по FTPS |

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

[Стратегия тестирования](docs/TEST_STRATEGY.ru.md) · [Эксплуатационный runbook](docs/OPERATIONS_RUNBOOK.ru.md)

<a id="quick-start"></a>
## Быстрый старт

> [PR #218: браузер и восстановление](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054), head `6e1821b`: **11/11 SQL-тестов**, включая backup/restore, и **2/2 реальных Chromium-сценария** с синтетическими аккаунтами. Также прошли 36 HTTP-запросов сценариев и 360 измеренных запросов. [Браузер](docs/AUTHENTICATED_BROWSER_LAB.ru.md) · [Восстановление](docs/RECOVERY_LAB.ru.md). Только локальная приёмка.

> **Нужно:** [.NET SDK 10](https://dotnet.microsoft.com/download/dotnet/10.0) · SQL Server 2019+ или Azure SQL · Git · по желанию Node.js 22 (тесты) и Docker Desktop

```bash
git clone https://github.com/ViolettaNcl/DentalClinic.git
cd DentalClinic
cp appsettings.Example.json appsettings.json   # PowerShell: Copy-Item appsettings.Example.json appsettings.json
dotnet tool restore && dotnet restore
dotnet ef database update
dotnet run --launch-profile http                # → http://localhost:5192 · Swagger на /swagger
```

Перед запуском замените в `appsettings.json` примеры строки подключения, JWT, адресов и данных клиники — настоящие секреты коммитить нельзя.

<details>
<summary><strong>Запуск через Docker Compose</strong></summary>

```bash
cp .env.example .env      # замените все заглушки
docker compose up --build # → http://localhost:8080 · SQL Server на localhost:1433
```

</details>

<details>
<summary><strong>Запуск тестов</strong></summary>

```bash
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj --configuration Release
npm install
npm run test:js
npx playwright install chromium
npm run test:e2e                      # публичный сайт по умолчанию
BASE_URL=http://localhost:5192 npx playwright test   # или локальное/согласованное окружение
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

</details>

<details>
<summary><strong>Справочник настроек</strong></summary>

Переменные окружения используют `__` для вложенных ключей, например `Jwt__Key`.

| Параметр | Назначение | Требование |
|---|---|---|
| `ConnectionStrings__DefaultConnection` | Подключение к SQL Server | Обязательно |
| `Jwt__Key` | Секрет подписи HMAC, ≥ 32 байт UTF-8 | Обязательно |
| `Jwt__Issuer`, `Jwt__Audience` | Границы проверки токена | Обязательно |
| `AllowedOrigins__0` | Доверенный адрес браузера | Вне same-origin по умолчанию |
| `Clinic__Phone`, `__Email`, `__Address`, `__Hours` | Публичные контакты на сайте и карте | Обязательно для production |
| `Clinic__Latitude`, `Clinic__Longitude` | Точная точка на карте и локальная оценка времени в пути | Рекомендуется |
| `Scheduling__*` | Часовой пояс, часы работы, шаг слотов, запас времени | Рекомендуется |
| `Gemini__ApiKey` | «Дента» и перевод отзывов | Обязательно для AI-функций |
| `ElevenLabs__ApiKey` | Голосовые ответы | Опционально |
| `CRON_SECRET` | Аутентификация служебных маршрутов Vercel | Обязательно на Vercel |

Перед настройкой общего или production-окружения прочитайте раздел [Безопасность](docs/SECURITY.md).

</details>

## Эксплуатационные границы

- **Медицинская безопасность** — «Дента», Smile Meter и Dental Studio носят информационный характер и не ставят диагноз и не планируют лечение.
- **Эксплуатация** — нужны управляемые оператором секреты, внешняя БД и отдельно выданный доступ администраторов.
- **Известные ограничения** — пока нет MFA и восстановления пароля для администраторов; для нескольких экземпляров SignalR нужен backplane; отзыв токена при выходе действует в пределах экземпляра. Подробнее — в разделе [Безопасность](docs/SECURITY.md).
- **Развёртывание** — production работает на **Render** (бесплатный тариф) по адресу [dental-clinic-vjux.onrender.com](https://dental-clinic-vjux.onrender.com/) через [`render.yaml`](render.yaml) с настроенным автодеплоем ветки `main`; бесплатный сервис засыпает без посещений и просыпается за 30–60 секунд. Конфигурация Vercel сохранена как альтернатива. См. [руководство по развёртыванию](docs/DEPLOYMENT.md#бесплатный-хостинг-на-render-вместо-vercel).

<a id="documentation"></a>
## Документация

| Руководство | Русский | English |
|---|:-:|:-:|
| Карта возможностей и исходников | [Открыть](docs/PRODUCT_MAP.ru.md) | [Open](docs/PRODUCT_MAP.md) |
| Маршрут знакомства | [Открыть](docs/REVIEWER_GUIDE.ru.md) | [Open](docs/REVIEWER_GUIDE.md) |
| Бизнес-процессы | [Открыть](docs/DOMAIN_WORKFLOWS.ru.md) | [Open](docs/DOMAIN_WORKFLOWS.md) |
| Архитектурные решения | [Открыть](docs/ENGINEERING_DECISIONS.ru.md) | [Open](docs/ENGINEERING_DECISIONS.md) |
| Интерактивный обзор продукта | [Открыть](docs/PRODUCT_TOUR.ru.md) | [Open](docs/PRODUCT_TOUR.md) |
| Практические сценарии API | [Открыть](docs/API_RECIPES.ru.md) | [Open](docs/API_RECIPES.md) |
| Модель угроз STRIDE | [Открыть](docs/THREAT_MODEL.ru.md) | [Open](docs/THREAT_MODEL.md) |
| Производительность и ML | [Открыть](docs/BENCHMARKS.ru.md) | [Open](docs/BENCHMARKS.md) |
| Research Lab | [Открыть](docs/RESEARCH_LAB.ru.md) | [Open](docs/RESEARCH_LAB.md) |
| Локальная браузерная регрессия | [Открыть](docs/LOCAL_BROWSER_REGRESSION.ru.md) | [Open](docs/LOCAL_BROWSER_REGRESSION.md) |
| SQL Server Integration Lab | [Открыть](docs/SQL_SERVER_LAB.ru.md) | [Open](docs/SQL_SERVER_LAB.md) |
| Авторизованный браузер | [Открыть](docs/AUTHENTICATED_BROWSER_LAB.ru.md) | [Open](docs/AUTHENTICATED_BROWSER_LAB.md) |
| Backup & Recovery Lab | [Открыть](docs/RECOVERY_LAB.ru.md) | [Open](docs/RECOVERY_LAB.md) |
| Центр сообщества | [Открыть](docs/COMMUNITY_HUB.ru.md) | [Open](docs/COMMUNITY_HUB.md) |
| Release Center | [Открыть](docs/RELEASE_CENTER.ru.md) | [Open](docs/RELEASE_CENTER.md) |
| Архитектурный атлас | [Открыть](docs/ARCHITECTURE_ATLAS.ru.md) | [Open](docs/ARCHITECTURE_ATLAS.md) |
| Инженерный Cookbook | [Открыть](docs/cookbook/README.ru.md) | [Open](docs/cookbook/README.md) |
| Портал документации — сборка и публикация | [Открыть](docs/DOCUMENTATION_PORTAL.ru.md) | [Open](docs/DOCUMENTATION_PORTAL.md) |
| Стратегия тестирования | [Открыть](docs/TEST_STRATEGY.ru.md) | [Open](docs/TEST_STRATEGY.md) |
| Эксплуатационный runbook | [Открыть](docs/OPERATIONS_RUNBOOK.ru.md) | [Open](docs/OPERATIONS_RUNBOOK.md) |
| Архитектура — компоненты, границы доверия, потоки данных | [Открыть](docs/ARCHITECTURE.md) | [Open](docs/en/ARCHITECTURE.md) |
| REST API — маршруты, права доступа, лимиты, ошибки | [Открыть](docs/API.md) | [Open](docs/en/API.md) |
| Словарь данных — сущности, ограничения, хранение | [Открыть](docs/DATA_DICTIONARY.md) | [Open](docs/en/DATA_DICTIONARY.md) |
| Руководство разработчика — запуск, миграции, тесты | [Открыть](docs/DEVELOPER_GUIDE.md) | [Open](docs/en/DEVELOPER_GUIDE.md) |
| Развёртывание — Vercel, Docker, cron, проверки выпуска | [Открыть](docs/DEPLOYMENT.md) | [Open](docs/en/DEPLOYMENT.md) |
| Безопасность — меры защиты, секреты, остаточные риски | [Открыть](docs/SECURITY.md) | [Open](docs/en/SECURITY.md) |
| Руководство пациента — посетители и пациенты | [Открыть](docs/USER_GUIDE.md) | [Open](docs/en/USER_GUIDE.md) |
| Руководство администратора — клиника и суперадмин | [Открыть](docs/ADMIN_GUIDE.md) | [Open](docs/en/ADMIN_GUIDE.md) |
| Dental Studio — WebGL, ML и лицензии | [Открыть](docs/DENTAL_STUDIO.ru.md) | [Open](docs/DENTAL_STUDIO.md) |
| Portfolio Case Study и галерея | [Галерея](docs/showcase/README.md) | [Case study](docs/CASE_STUDY.md) |

Начните с [центра документации](docs/README.ru.md). Участие: [CONTRIBUTING.md](CONTRIBUTING.md) · планы: [ROADMAP.md](ROADMAP.md) · уязвимости: [SECURITY.md](SECURITY.md) · история: [CHANGELOG.md](CHANGELOG.md).

<br>

<img src="docs/assets/readme-footer-ru.svg" width="100%" alt="DentalClinic — создано с заботой · лицензия MIT">

<div align="center">
<sub>Автор и сопровождение — <a href="https://github.com/ViolettaNcl">Violetta Nicolaou</a> · распространяется по <a href="LICENSE">лицензии MIT</a> · Если проект оказался полезен, можно поставить ему звезду.</sub>
</div>
