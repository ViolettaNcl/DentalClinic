<div align="center">

<img src="wwwroot/assets/images/logo/apple-touch-icon.png" width="76" alt="Логотип DentalClinic">

# DentalClinic

**Full-stack платформа стоматологических услуг и интерактивное технологическое портфолио.**

Публичный сайт · кабинет пациента · управление клиникой · AI · WebGL и ML

[Демо](https://dental-clinic-vjux.onrender.com/) · [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Кейс (EN)](docs/CASE_STUDY.md) · [Документация](docs/README.ru.md) · [English](README.md)

[![CI](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml/badge.svg)](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml) [![CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml/badge.svg)](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml) [![License](https://img.shields.io/badge/license-MIT-147c68)](LICENSE) [![.NET](https://img.shields.io/badge/.NET-10-512bd4)](DentalClinic.csproj)

</div>

## Showcase

<!-- showcase:start -->
![Dental Studio — оригинальная иллюстрация](wwwroot/assets/images/dental-studio/studio-hero.webp)

*Иллюстрация из актуального проекта, не скриншот. Старые кадры убраны из витрины; для публикации необходимы новые английские скриншоты.*

[Открыть сайт](https://dental-clinic-vjux.onrender.com/) · [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Происхождение кадров](docs/screenshots/README.md)
<!-- showcase:end -->

## Возможности

| Раздел | Функции |
|---|---|
| Публичный сайт | Каталог и цены, врачи, карты, запись, отзывы, пять языков и RTL |
| Кабинет пациента | Сессии, история, профиль, перенос и отмена записи, уведомления |
| Администрирование | CRM заявок, расписание, каталог, аналитика, модерация, управление доступом |
| Дента | База знаний, опциональный Gemini и голос, переход к записи |
| Dental Studio | Послойное 3D, вымышленный паспорт, Smile Meter, двойник, аналитика, Vision Lab |

Портфолио-демонстрация, не клиническая система. Не вводите реальные персональные или медицинские данные.

## Dental Studio

<table><tr><td width="50%"><img src="wwwroot/assets/images/dental-studio/molar-hero.webp" alt="Иллюстрация анатомии" width="100%"></td><td width="50%"><img src="wwwroot/assets/images/dental-studio/next/twin-perspective.webp" alt="Концепт двойника" width="100%"></td></tr><tr><td><strong>3D Anatomy</strong><br>8 послойных GLB, 32 позиции FDI, вращение, масштаб и управление тканями.</td><td><strong>Digital Twin</strong><br>Процедурная сцена шести помещений, выбор кабинетов и план.</td></tr><tr><td><img src="wwwroot/assets/images/dental-studio/next/analytics-art.webp" alt="Иллюстрация аналитики" width="100%"></td><td><img src="wwwroot/assets/images/dental-studio/next/vision-panorama.webp" alt="Иллюстрация атласа" width="100%"></td></tr><tr><td><strong>Analytics</strong><br>OLS-прогноз и временная проверочная выборка.</td><td><strong>Vision Lab</strong><br>Атлас и отдельный эксперимент обученной MLP.</td></tr></table>

*Иллюстрации проекта, не скриншоты и не клинические данные.*

MLP: IoU 85,59%, Dice 92,23% на синтетических фантомах. OLS: 28 искусственных наблюдений, MAE 0,00 против 1,00 у сезонного базового алгоритма на построенной отложенной выборке. Это не показатели клинической точности.

[Руководство Studio](docs/DENTAL_STUDIO.ru.md) · [Обучение Vision](docs/DENTAL_VISION_TRAINING.md) · [Лицензии](docs/DENTAL_STUDIO_ASSETS.md)

## Архитектура

```mermaid
flowchart LR
    UI[Public website / patient / admin] --> API[ASP.NET Core 10]
    API --> DB[(SQL Server / EF Core)]
    API --> RT[SignalR / hosted jobs]
    API --> AI[Optional Denta providers]
    UI --> Studio[Educational Studio]
    Studio --> GL[Local WebGL / GLB]
    Studio --> ML[Synthetic OLS / MLP]
```

Модульный монолит ASP.NET Core 10: REST API, статический фронтенд, SignalR, SQL Server/EF Core. Three.js, Meshopt, GLB, SVG, Canvas и ML выполняются в браузере. JWT-cookie, BCrypt, проверка origin, rate limits и ограничения БД. Docker, Render, альтернативный Vercel, GitHub Actions.

[Архитектура](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Безопасность](docs/SECURITY.md)

## Быстрый старт

.NET SDK 10, SQL Server 2019+ или Azure SQL, Git; Node.js 22 для JS и E2E.

```bash
git clone https://github.com/ViolettaNcl/DentalClinic.git
cd DentalClinic
cp appsettings.Example.json appsettings.json
# Настройте локальную БД, JWT и доверенный origin.
dotnet tool restore
dotnet restore
dotnet ef database update
dotnet run --launch-profile http
```

Адрес: `http://localhost:5192`. Секреты и реальные данные пациентов не должны попадать в Git. Docker и Windows: [руководство](docs/DEVELOPER_GUIDE.md).

## Тесты и развёртывание

```bash
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj --configuration Release
npm install
npm run test:js
npx playwright install chromium
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

Render настроен на main; Git-деплой Vercel приостановлен. Значки CI не доказывают точную версию сайта или визуальную приёмку. [Приёмка](docs/FINAL_RELEASE.md) · [QA](docs/QA_CHECKLIST.md) · [Развёртывание](docs/DEPLOYMENT.md).

## Документация

| Тема | Русский | English |
|---|---|---|
| Разработка | [RU](docs/DEVELOPER_GUIDE.md) | [EN](docs/en/DEVELOPER_GUIDE.md) |
| Архитектура | [RU](docs/ARCHITECTURE.md) | [EN](docs/en/ARCHITECTURE.md) |
| API и данные | [API](docs/API.md) · [БД](docs/DATA_DICTIONARY.md) | [API](docs/en/API.md) · [Data](docs/en/DATA_DICTIONARY.md) |
| Пользователь и администратор | [Пользователь](docs/USER_GUIDE.md) · [Админ](docs/ADMIN_GUIDE.md) | [User](docs/en/USER_GUIDE.md) · [Admin](docs/en/ADMIN_GUIDE.md) |
| Деплой и безопасность | [Деплой](docs/DEPLOYMENT.md) · [Защита](docs/SECURITY.md) | [Deploy](docs/en/DEPLOYMENT.md) · [Security](docs/en/SECURITY.md) |
| Studio | [RU](docs/DENTAL_STUDIO.ru.md) | [EN](docs/DENTAL_STUDIO.md) |

[Центр документации](docs/README.ru.md) · [Кейс (EN)](docs/CASE_STUDY.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)

## Лицензия и участие

[Contributing](CONTRIBUTING.md) · [Уязвимости](SECURITY.md) · [MIT](LICENSE). Модели имеют отдельные лицензии ([источники](docs/DENTAL_STUDIO_ASSETS.md)). Коммерческая эксплуатация требует [отдельной проверки](docs/COMPLIANCE_RELEASE_GATE.md).
