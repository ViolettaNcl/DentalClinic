<div align="center">

<img src="docs/assets/readme-hero.svg" alt="DentalClinic — dental clinic portfolio platform" width="100%">

<p>
  <strong>A portfolio dental clinic platform with product-style engineering.</strong><br>
  <sub>Online booking · appointment CRM · realtime notifications · secure sessions · in-page routes · AI assistant · WebGL · ML · 5 languages</sub>
</p>

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/English-13B39B?style=for-the-badge" alt="English"></a>
  <a href="README.ru.md"><img src="https://img.shields.io/badge/Русский-0A8A77?style=for-the-badge" alt="Русский"></a>
</p>

<p>
  <a href="https://dental-clinic-vjux.onrender.com/"><img src="https://img.shields.io/badge/Live_demo-13B39B?style=for-the-badge&logo=render&logoColor=white" alt="Live demo"></a>
  <a href="docs/README.md"><img src="https://img.shields.io/badge/Docs-0A8A77?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Documentation"></a>
  <a href="docs/en/ARCHITECTURE.md"><img src="https://img.shields.io/badge/Architecture-0A534A?style=for-the-badge&logo=diagramsdotnet&logoColor=white" alt="Architecture"></a>
  <a href="docs/en/API.md"><img src="https://img.shields.io/badge/API-FFB672?style=for-the-badge&logo=swagger&logoColor=111111" alt="API"></a>
  <a href="docs/en/SECURITY.md"><img src="https://img.shields.io/badge/Security-111827?style=for-the-badge&logo=letsencrypt&logoColor=white" alt="Security"></a>
</p>

<p>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/e2e.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/e2e.yml/badge.svg" alt="Production E2E"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a>
  <a href="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/production-smoke.yml"><img src="https://github.com/ViolettaNcl/DentalClinic/actions/workflows/production-smoke.yml/badge.svg" alt="Production smoke"></a>
  <img src="https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet" alt=".NET 10">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2ea44f.svg" alt="MIT License"></a>
</p>

<p>
  <a href="#showcase">Showcase</a> ·
  <a href="#features">Features</a> ·
  <a href="#whats-new">What's new</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quality">Quality</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="docs/CASE_STUDY.md">Case study</a> ·
  <a href="#documentation">Docs</a>
</p>

</div>

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

<a id="showcase"></a>
## Showcase

<!-- showcase:start -->
<p align="center">
  <img src="docs/showcase/showcase.svg" alt="Current animated DentalClinic desktop and mobile showcase" width="100%">
</p>

<p align="center"><sub>Actual Render browser captures from December 13, 2026: eight scenes, 22 screenshots in the gallery, English UI.</sub></p>

<p align="center"><a href="docs/showcase/README.md">All screenshots</a> · <a href="docs/CASE_STUDY.md">Portfolio Case Study</a> · <a href="docs/showcase/manifest.json">Capture manifest</a></p>
<!-- showcase:end -->

## About the project

DentalClinic brings service discovery, patient booking and clinic operations into one ASP.NET Core application. It demonstrates end-to-end software engineering, from domain invariants and data protection to interactive UI and delivery. The live site is a demonstration; do not enter real personal or medical information. Privacy, legal and operational tooling are implemented as engineering foundations, not proof of clinical or legal readiness. See [final acceptance and limitations](docs/FINAL_RELEASE.md) and [commercial release gate](docs/COMPLIANCE_RELEASE_GATE.md).

**Start here:** [interactive product tour](docs/PRODUCT_TOUR.md) · [5/15-minute reviewer guide](docs/REVIEWER_GUIDE.md) · [capability map](docs/PRODUCT_MAP.md) · [domain workflows](docs/DOMAIN_WORKFLOWS.md).

<a id="features"></a>
## Features

<table>
<tr>
<td width="33%" valign="top">

### Public website

- Service catalogue and database-backed reference prices
- RUB, USD, EUR and DZD display currencies
- Doctor profiles, guest appointment requests and in-page routes
- Reviews, translation and five UI languages, including Arabic RTL

</td>
<td width="33%" valign="top">

### Patient portal

- Registration, secure sessions and profile management
- Appointment history, rescheduling and cancellation
- Reviews for completed visits and realtime notifications
- Password-confirmed data export, privacy requests and marketing preferences

</td>
<td width="33%" valign="top">

### Clinic operations

- Appointment CRM, phone bookings and availability-aware schedules
- Doctor and service management, review moderation
- Analytics, XLSX exports and printable reports
- Administrator access, knowledge review, audit and system health

</td>
</tr>
<tr>
<td valign="top">

### Denta assistant

- Clinic facts retrieved from SQL before optional Gemini generation
- Validated structured answers, browser SSE and booking hand-off
- Optional ElevenLabs speech and admin conversation statistics

</td>
<td valign="top">

### Security and privacy

- HttpOnly JWT cookies, token revocation and role/ownership checks
- Same-origin validation, rate limits and SQL-backed quotas
- Privacy request queue, consent records, retention and audit controls

</td>
<td valign="top">

### Interactive experience

- Responsive pages, keyboard navigation and reduced-motion support
- Localized interface and native dialogs
- Dental Studio: browser-side 3D, educational visualizations and synthetic ML

</td>
</tr>
</table>

[Full capability map](docs/PRODUCT_MAP.md) · [User guide](docs/en/USER_GUIDE.md) · [Administrator guide](docs/en/ADMIN_GUIDE.md)

<a id="whats-new"></a>
## What's new

The latest extension includes **[Dental Studio](docs/DENTAL_STUDIO.md)**, a browser-based educational workspace with layered tooth anatomy, a fictional dental passport, the existing Smile Meter, a clinic digital twin, booking forecasts and a segmentation experiment. Three.js and the ML models run locally; the data and evaluation metrics are synthetic.

The service catalogue now includes the missing Fillings reference prices through a guarded database migration. The existing administrator-managed prices are preserved. [Price migration](docs/DENTAL_STUDIO_FILLINGS_FIX.md).

[Explore Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Case study](docs/CASE_STUDY.md) · [Changelog](CHANGELOG.md)

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

<a id="architecture"></a>
## Architecture

<p align="center">
  <img src="docs/assets/readme-architecture.svg" alt="Animated architecture diagram: browser, ASP.NET Core 10 modular monolith, SQL Server, SignalR, Gemini, ElevenLabs, Yandex Maps and Vercel Cron" width="100%">
</p>

One deployable **ASP.NET Core 10 modular monolith** owns the static frontend, REST API, SignalR hub, background workflows and database access. Controllers handle HTTP concerns, domain services own the rules, and SQL constraints are the last line of defence — so no single layer is the only guard.

<details>
<summary><strong>Request and session flow (Mermaid)</strong></summary>

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as ASP.NET Core
    participant C as Token cache
    participant D as SQL Server
    B->>A: POST /api/auth/login
    A->>D: Account + BCrypt hash
    A-->>B: Set-Cookie dc_auth (HttpOnly, SameSite=Strict)
    B->>A: GET /api/... (cookie)
    A->>C: Revoked jti? Token version cached?
    alt cache miss
        A->>D: Current token version
        D-->>A: version
    end
    A-->>B: 200 data · 401 revoked · 503 retry when DB is slow
```

</details>

Deep dive: [architecture guide](docs/en/ARCHITECTURE.md) — trust boundaries, request flows and design decisions.

## Technology stack

| Layer | Stack |
|---|---|
| **Backend** | ![C#](https://img.shields.io/badge/C%23-239120?logo=csharp&logoColor=white) ![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core_10-512BD4?logo=dotnet&logoColor=white) ![SignalR](https://img.shields.io/badge/SignalR-0A534A) ![Hosted services](https://img.shields.io/badge/Hosted_services-0A8A77) |
| **Data** | ![EF Core](https://img.shields.io/badge/EF_Core_10-512BD4?logo=dotnet&logoColor=white) ![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?logo=microsoftsqlserver&logoColor=white) ![Migrations](https://img.shields.io/badge/Code--first_migrations-0A534A) |
| **Security** | ![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white) ![BCrypt](https://img.shields.io/badge/BCrypt-0A8A77) ![CodeQL](https://img.shields.io/badge/CodeQL-2F363D?logo=github&logoColor=white) |
| **Frontend** | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/ES_modules-F7DF1E?logo=javascript&logoColor=111) ![i18n](https://img.shields.io/badge/i18n-5_languages_·_RTL-13B39B) |
| **3D / ML** | ![Three.js](https://img.shields.io/badge/Three.js-WebGL-13B39B?logo=threedotjs&logoColor=white) ![GLB](https://img.shields.io/badge/GLB-Meshopt-0A534A) ![OLS](https://img.shields.io/badge/ML-OLS-FFB672) ![MLP](https://img.shields.io/badge/Neural_network-MLP-0A8A77) |
| **Integrations** | ![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?logo=googlegemini&logoColor=white) ![ElevenLabs](https://img.shields.io/badge/ElevenLabs-000000) ![Yandex Maps](https://img.shields.io/badge/Yandex_Maps-FC3F1D) |
| **Delivery** | ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=111) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white) ![GHCR](https://img.shields.io/badge/GHCR-181717?logo=github&logoColor=white) |
| **Testing** | ![xUnit](https://img.shields.io/badge/xUnit-512BD4) ![Node test runner](https://img.shields.io/badge/node:test-339933?logo=nodedotjs&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white) ![axe-core](https://img.shields.io/badge/axe--core-663399) |

<a id="quality"></a>
## Quality gates

> Verified PR #216 head `c957848`: [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158224569) passed application/container build, migration discovery, **518/518 .NET** and **306/306 JS** tests; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222917), [portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222868), [local browser 8/8](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012) and [research reproduction](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222898) passed. These checks do not establish production deployment identity, SQL Server migration application or full clinical acceptance. [Evidence and limitations](docs/FINAL_RELEASE.md).

> Separate [SQL Server lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011) on PR #217 head `7c935e3`: **10/10 SQL tests**, 36 actual local HTTP scenario requests and 360 benchmark reads with zero errors. [Methodology and measured results](docs/SQL_SERVER_LAB.md). Not production or clinical acceptance.

| Workflow | Scope |
|---|---|
| **CI** | Release build, JavaScript and .NET test suites |
| **Production E2E** | Health, canonical URLs, accessibility (axe), languages + RTL, horizontal overflow, chat — on desktop and mobile |
| **CodeQL** | Static security analysis for C# and JavaScript |
| **Production smoke** | Scheduled health and public-route checks of the live site |
| **Portfolio showcase** | Real browser captures, selected source parity and showcase publication |
| **CD** | Test gate, GHCR image publication, optional FTPS fallback delivery |

<img src="docs/assets/readme-divider.svg" width="100%" alt="" aria-hidden="true">

[Test strategy](docs/TEST_STRATEGY.md) · [Operations runbook](docs/OPERATIONS_RUNBOOK.md)

<a id="quick-start"></a>
## Quick start

> [PR #218 authenticated browser and recovery lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054), head `6e1821b`: **11/11 SQL tests** including backup/restore and **2/2 actual Chromium scenarios** with synthetic patient/admin sessions. 36 HTTP scenarios and 360 measured reads also passed. [Browser evidence](docs/AUTHENTICATED_BROWSER_LAB.md) · [Recovery](docs/RECOVERY_LAB.md). Local only, not production acceptance.

> **Prerequisites:** [.NET SDK 10](https://dotnet.microsoft.com/download/dotnet/10.0) · SQL Server 2019+ or Azure SQL · Git · optional Node.js 22 (tests) and Docker Desktop

```bash
git clone https://github.com/ViolettaNcl/DentalClinic.git
cd DentalClinic
cp appsettings.Example.json appsettings.json   # PowerShell: Copy-Item appsettings.Example.json appsettings.json
dotnet tool restore && dotnet restore
dotnet ef database update
dotnet run --launch-profile http                # → http://localhost:5192 · Swagger at /swagger
```

Replace the example database, JWT, origin and clinic values in `appsettings.json` first — real secrets must never be committed.

<details>
<summary><strong>Run with Docker Compose</strong></summary>

```bash
cp .env.example .env      # replace every placeholder
docker compose up --build # → http://localhost:8080 · SQL Server on localhost:1433
```

</details>

<details>
<summary><strong>Run the test suites</strong></summary>

```bash
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj --configuration Release
npm install
npm run test:js
npx playwright install chromium
npm run test:e2e                      # public site by default
BASE_URL=http://localhost:5192 npx playwright test   # or a local/approved environment
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

</details>

<details>
<summary><strong>Configuration reference</strong></summary>

Environment variables use `__` for nested keys, e.g. `Jwt__Key`.

| Setting | Purpose | Requirement |
|---|---|---|
| `ConnectionStrings__DefaultConnection` | SQL Server connection | Required |
| `Jwt__Key` | HMAC signing secret, ≥ 32 UTF-8 bytes | Required |
| `Jwt__Issuer`, `Jwt__Audience` | Token validation boundaries | Required |
| `AllowedOrigins__0` | Trusted browser origin | Outside same-origin defaults |
| `Clinic__Phone`, `__Email`, `__Address`, `__Hours` | Public contact details shown on the site and map | Required for production content |
| `Clinic__Latitude`, `Clinic__Longitude` | Exact map pin and local ETA estimate | Recommended |
| `Scheduling__*` | Time zone, opening hours, slot interval, lead time | Recommended |
| `Gemini__ApiKey` | Denta and review translation | Required for AI features |
| `ElevenLabs__ApiKey` | Voice responses | Optional |
| `CRON_SECRET` | Vercel maintenance endpoint authentication | Required on Vercel |

See [Security](docs/en/SECURITY.md) before configuring any shared or production environment.

</details>

## Operational boundaries

- **Medical safety** — Denta, Smile Meter and Dental Studio are informational, never diagnostic or treatment-planning tools.
- **Operations** — deployment needs operator-managed secrets, an external database and separately provisioned administrators.
- **Known limits** — no administrator MFA or password recovery yet; multi-instance SignalR needs a backplane; logout revocation is per instance. Details in [Security](docs/en/SECURITY.md).
- **Deployment status** — production runs on **Render** (free plan) at [dental-clinic-vjux.onrender.com](https://dental-clinic-vjux.onrender.com/) via [`render.yaml`](render.yaml) with automatic deployment configured for `main`; the free instance sleeps when idle and wakes in ~30–60 s. The Vercel configuration is kept as an alternative. See the [deployment guide](docs/en/DEPLOYMENT.md#5a-free-hosting-on-render-alternative-to-vercel).

<a id="documentation"></a>
## Documentation

| Guide | English | Русский |
|---|:-:|:-:|
| Product capabilities and source map | [Open](docs/PRODUCT_MAP.md) | [Открыть](docs/PRODUCT_MAP.ru.md) |
| Reviewer guide | [Open](docs/REVIEWER_GUIDE.md) | [Открыть](docs/REVIEWER_GUIDE.ru.md) |
| Domain workflows | [Open](docs/DOMAIN_WORKFLOWS.md) | [Открыть](docs/DOMAIN_WORKFLOWS.ru.md) |
| Engineering decisions | [Open](docs/ENGINEERING_DECISIONS.md) | [Открыть](docs/ENGINEERING_DECISIONS.ru.md) |
| Interactive product tour | [Open](docs/PRODUCT_TOUR.md) | [Открыть](docs/PRODUCT_TOUR.ru.md) |
| API recipes | [Open](docs/API_RECIPES.md) | [Открыть](docs/API_RECIPES.ru.md) |
| STRIDE threat model | [Open](docs/THREAT_MODEL.md) | [Открыть](docs/THREAT_MODEL.ru.md) |
| Performance and ML evidence | [Open](docs/BENCHMARKS.md) | [Открыть](docs/BENCHMARKS.ru.md) |
| Research Lab | [Open](docs/RESEARCH_LAB.md) | [Открыть](docs/RESEARCH_LAB.ru.md) |
| Local browser regression | [Open](docs/LOCAL_BROWSER_REGRESSION.md) | [Открыть](docs/LOCAL_BROWSER_REGRESSION.ru.md) |
| SQL Server Integration Lab | [Open](docs/SQL_SERVER_LAB.md) | [Открыть](docs/SQL_SERVER_LAB.ru.md) |
| Authenticated browser lab | [Open](docs/AUTHENTICATED_BROWSER_LAB.md) | [Открыть](docs/AUTHENTICATED_BROWSER_LAB.ru.md) |
| Backup & Recovery Lab | [Open](docs/RECOVERY_LAB.md) | [Открыть](docs/RECOVERY_LAB.ru.md) |
| Community hub | [Open](docs/COMMUNITY_HUB.md) | [Открыть](docs/COMMUNITY_HUB.ru.md) |
| Release Center | [Open](docs/RELEASE_CENTER.md) | [Открыть](docs/RELEASE_CENTER.ru.md) |
| Architecture atlas | [Open](docs/ARCHITECTURE_ATLAS.md) | [Открыть](docs/ARCHITECTURE_ATLAS.ru.md) |
| Engineering cookbook | [Open](docs/cookbook/README.md) | [Открыть](docs/cookbook/README.ru.md) |
| Documentation portal — preview and publication | [Open](docs/DOCUMENTATION_PORTAL.md) | [Открыть](docs/DOCUMENTATION_PORTAL.ru.md) |
| Test strategy | [Open](docs/TEST_STRATEGY.md) | [Открыть](docs/TEST_STRATEGY.ru.md) |
| Operations runbook | [Open](docs/OPERATIONS_RUNBOOK.md) | [Открыть](docs/OPERATIONS_RUNBOOK.ru.md) |
| Architecture — components, trust boundaries, data flow | [Open](docs/en/ARCHITECTURE.md) | [Открыть](docs/ARCHITECTURE.md) |
| REST API — routes, access rules, limits, errors | [Open](docs/en/API.md) | [Открыть](docs/API.md) |
| Data dictionary — entities, constraints, retention | [Open](docs/en/DATA_DICTIONARY.md) | [Открыть](docs/DATA_DICTIONARY.md) |
| Developer guide — setup, migrations, tests | [Open](docs/en/DEVELOPER_GUIDE.md) | [Открыть](docs/DEVELOPER_GUIDE.md) |
| Deployment — Vercel, Docker, cron, release checks | [Open](docs/en/DEPLOYMENT.md) | [Открыть](docs/DEPLOYMENT.md) |
| Security — controls, secrets, residual risks | [Open](docs/en/SECURITY.md) | [Открыть](docs/SECURITY.md) |
| User guide — visitors and patients | [Open](docs/en/USER_GUIDE.md) | [Открыть](docs/USER_GUIDE.md) |
| Administrator guide — clinic and super-admin | [Open](docs/en/ADMIN_GUIDE.md) | [Открыть](docs/ADMIN_GUIDE.md) |
| Dental Studio — WebGL, ML and assets | [Open](docs/DENTAL_STUDIO.md) | [Открыть](docs/DENTAL_STUDIO.ru.md) |
| Portfolio Case Study and showcase | [Case study](docs/CASE_STUDY.md) | [Галерея](docs/showcase/README.md) |

Start at the [documentation hub](docs/README.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md) · [Community conduct](CODE_OF_CONDUCT.md) · plans: [ROADMAP.md](ROADMAP.md) · vulnerabilities: [SECURITY.md](SECURITY.md) · history: [CHANGELOG.md](CHANGELOG.md).

<br>

<img src="docs/assets/readme-footer.svg" width="100%" alt="DentalClinic — engineered with care · MIT licensed">

<div align="center">
<sub>Built and maintained by <a href="https://github.com/ViolettaNcl">Violetta Nicolaou</a> · released under the <a href="LICENSE">MIT License</a> · If you find the project useful, consider starring the repository.</sub>
</div>
