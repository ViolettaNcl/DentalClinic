<div align="center">

<img src="wwwroot/assets/images/logo/apple-touch-icon.png" width="76" alt="DentalClinic logo">

# DentalClinic

**Full-stack dental service platform and interactive medical technology portfolio.**

Public website · patient portal · clinic operations · AI assistant · WebGL & ML

[Live demo](https://dental-clinic-vjux.onrender.com/) · [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Case study](docs/CASE_STUDY.md) · [Documentation](docs/README.md) · [Русский](README.ru.md)

[![CI](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml/badge.svg)](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml) [![CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml/badge.svg)](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml) [![License](https://img.shields.io/badge/license-MIT-147c68)](LICENSE) [![.NET](https://img.shields.io/badge/.NET-10-512bd4)](DentalClinic.csproj)

</div>

## Showcase

<!-- showcase:start -->
![Dental Studio — original concept artwork](wwwroot/assets/images/dental-studio/studio-hero.webp)

*Current project artwork, not a browser screenshot. Earlier screenshots have been retired from this showcase; fresh English desktop/mobile captures are required before publication.*

[Explore the live application](https://dental-clinic-vjux.onrender.com/) · [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Capture provenance](docs/screenshots/README.md)
<!-- showcase:end -->

## Product

DentalClinic brings service discovery, appointment requests, patient self-service and clinic administration together in one modular application. Dental Studio extends the experience with independent educational 3D and synthetic ML modules.

| Experience | Capabilities |
|---|---|
| Public website | Service catalogue, live pricing, doctor profiles, maps, appointment requests, reviews, five locales and RTL |
| Patient portal | Cookie-based sessions, appointment history, profile, rescheduling and cancellation, notifications |
| Administration | Booking workflow, doctor schedules, service catalogue, analytics, moderation, access management |
| Denta | Clinic knowledge retrieval, optional Gemini assistance and voice, booking hand-off |
| Dental Studio | Layered 3D anatomy, fictional dental passport, Smile Meter link, digital twin, analytics, Vision Lab |

This is a portfolio demonstration, not a clinical product. Do not enter real personal or medical data.

## Dental Studio

<table><tr><td width="50%"><img src="wwwroot/assets/images/dental-studio/molar-hero.webp" alt="Anatomy concept illustration" width="100%"></td><td width="50%"><img src="wwwroot/assets/images/dental-studio/next/twin-perspective.webp" alt="Clinic twin concept illustration" width="100%"></td></tr><tr><td><strong>3D Anatomy</strong><br>Eight representative layered GLBs, 32 FDI positions, rotation, zoom and tissue controls.</td><td><strong>Digital Twin</strong><br>Procedural six-room WebGL scene, room selection and floor plan.</td></tr><tr><td><img src="wwwroot/assets/images/dental-studio/next/analytics-art.webp" alt="Analytics concept illustration" width="100%"></td><td><img src="wwwroot/assets/images/dental-studio/next/vision-panorama.webp" alt="Vision atlas concept illustration" width="100%"></td></tr><tr><td><strong>Analytics</strong><br>OLS booking forecast and temporal holdout validation.</td><td><strong>Vision Lab</strong><br>Six-image illustrative atlas and independent trained MLP experiment.</td></tr></table>

*Visuals above are actual project artwork, not screenshots or clinical records.*

The saved MLP report records IoU 85.59% and Dice 92.23% on generated validation phantoms. The booking model uses 28 synthetic observations; MAE is 0.00 vs 1.00 for the seasonal baseline on the constructed seven-day holdout. These are not real-world clinical or operational results.

[Studio technical reference](docs/DENTAL_STUDIO.md) · [ML training record](docs/DENTAL_VISION_TRAINING.md) · [Asset licenses](docs/DENTAL_STUDIO_ASSETS.md)

## Architecture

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

One ASP.NET Core deployment hosts the REST API, static frontend, SignalR and database access. Studio modules run locally in the browser without adding clinical data storage or a paid AI API.

| Layer | Technologies |
|---|---|
| Application | C#, .NET 10, ASP.NET Core, EF Core, SQL Server |
| Frontend | HTML, CSS, ES modules, five-language i18n |
| Interactive graphics | Three.js, Meshopt, GLB, SVG, Canvas |
| AI and ML | Denta integrations, local OLS and MLP on synthetic data |
| Security | JWT cookies, BCrypt, same-origin checks, rate limits, SQL constraints |
| Delivery and quality | Docker, Render, optional Vercel, GitHub Actions, xUnit, Node tests, Playwright, CodeQL |

[Architecture and decisions](docs/en/ARCHITECTURE.md) · [API reference](docs/en/API.md) · [Security](docs/en/SECURITY.md)

## Quick start

Requirements: .NET SDK 10, SQL Server 2019+ or Azure SQL, Git. Node.js 22 for JavaScript and browser tests.

```bash
git clone https://github.com/ViolettaNcl/DentalClinic.git
cd DentalClinic
cp appsettings.Example.json appsettings.json
# Configure the local database, JWT and trusted origin before continuing.
dotnet tool restore
dotnet restore
dotnet ef database update
dotnet run --launch-profile http
```

Local URL: `http://localhost:5192`. Never commit credentials or production patient data. Windows configuration and Docker instructions: [Developer guide](docs/en/DEVELOPER_GUIDE.md).

<details>
<summary>Docker Compose</summary>

```bash
cp .env.example .env
# Replace placeholders.
docker compose up --build
```

</details>

## Tests and delivery

```bash
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj --configuration Release
npm install
npm run test:js
npx playwright install chromium
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

Render Blueprint configures deployment from main. Vercel Git-triggered deployment is paused. Workflow badges describe their own runs only; they do not prove deployed-version parity or visual acceptance. See [release evidence](docs/FINAL_RELEASE.md), [QA checklist](docs/QA_CHECKLIST.md) and [deployment guide](docs/en/DEPLOYMENT.md).

## Documentation

| Topic | English | Русский |
|---|---|---|
| Getting started and development | [Guide](docs/en/DEVELOPER_GUIDE.md) | [Руководство](docs/DEVELOPER_GUIDE.md) |
| Architecture | [Architecture](docs/en/ARCHITECTURE.md) | [Архитектура](docs/ARCHITECTURE.md) |
| REST API and database | [API](docs/en/API.md) · [Data](docs/en/DATA_DICTIONARY.md) | [API](docs/API.md) · [Данные](docs/DATA_DICTIONARY.md) |
| User and admin workflows | [User](docs/en/USER_GUIDE.md) · [Admin](docs/en/ADMIN_GUIDE.md) | [Пользователь](docs/USER_GUIDE.md) · [Админ](docs/ADMIN_GUIDE.md) |
| Deployment and security | [Deploy](docs/en/DEPLOYMENT.md) · [Security](docs/en/SECURITY.md) | [Деплой](docs/DEPLOYMENT.md) · [Защита](docs/SECURITY.md) |
| Dental Studio | [Studio](docs/DENTAL_STUDIO.md) | [Studio](docs/DENTAL_STUDIO.ru.md) |

[Documentation hub](docs/README.md) · [English case study](docs/CASE_STUDY.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)

## Contributing and license

[Contributing](CONTRIBUTING.md) · [Report a vulnerability](SECURITY.md) · [MIT license](LICENSE). Third-party anatomical assets retain their respective licenses; see [provenance](docs/DENTAL_STUDIO_ASSETS.md). Commercial operation requires separate [release gates](docs/COMPLIANCE_RELEASE_GATE.md).
