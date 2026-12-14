# Changelog

All notable changes to DentalClinic are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); entries are grouped by release date because
the project ships continuously from `main`. Russian summary is provided for each release.

## 2026-12-14 — Release evidence and registry resilience

- Added bounded retries for the identical pinned SQL Server image, digest inspection, no implicit repull and sanitized pull evidence; tested transient and terminal outcomes.
- Added exact-main release preflight v2 with required jobs, workflow paths and attempt numbers, fresh live observations and stable main verification.
- [Corrected PR #223 CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49374509502): 526 .NET and 332 JS tests. [Main SQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49375106898): 11 SQL, 2 Chromium journeys and 840 measured public reads on an isolated fixture.
- Prepared revision-bracketed production smoke with strict response validation and structured sanitized evidence; actual public checks must pass for its own merge revision. Pages and release publication remain separate.

> **RU:** Устойчивость загрузки SQL Server, точная автоматизированная приёмка релиза, подтверждённая повторная SQL-проверка и подготовка проверки публичных маршрутов на точном SHA.

## 2026-12-14 — Dependency security and bounded concurrency

- Patched the two cryptography package floors to 10.0.16 and enforced transitive NuGet audit across app/test projects; verify the container runtime floor in CI.
- Added a bounded concurrent public-read benchmark at 1, 4 and 8 in-flight requests; [SQL evidence](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235352) confirms the 480 measured concurrent requests, 360 sequential requests, 11 SQL tests and 2 browser scenarios on a disposable fixture.
- [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235136): 518 .NET and 313 JavaScript tests passed. No production capacity or real clinic readiness claim.

> **RU:** Устранены предупреждения NuGet, добавлена проверка параллельной нагрузки на изолированном стенде. Публикация портала и фактическая версия Render проверяются отдельно.

## 2026-12-13 — Authenticated browser and recovery acceptance

- Added real Chromium patient/admin and mobile RTL journeys against isolated ASP.NET Core and SQL Server, including keyboard cancellation, moderation and persisted notification read state.
- Added checksum backup, VERIFYONLY, restore to a fresh database and DBCC CHECKDB test; source and recovered snapshot are independently checked.
- Repaired cookie-only session restoration, booking submit guards, native notification controls and accessible confirmation dialog cleanup.
- [Verified run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054): 11/11 SQL tests, 36 HTTP scenario requests, 360/360 measured reads and 2/2 authenticated browser scenarios. Synthetic data only; no production recovery guarantee.

> **RU:** Реальная локальная браузерная приёмка, backup/restore, исправления сессии, записи и уведомлений. Production отдельно.

## 2026-12-13 — SQL Server integration and performance evidence

- Added disposable SQL Server Developer lab with independent relational test project, fresh/upgrade migration checks, real filtered indexes, foreign keys and notification constraints.
- Added an additive guard for legacy administrator tables missing CreatedAt; preserve existing timestamps, backfill only missing schema with migration time.
- Serialized explicit scheduling writes with a transaction-owned SQL application lock; include cancellation and classify bounded lock/DB contention as temporary failure.
- Real local patient/admin HTTP scenarios verify cookies, roles, concurrent overlap and confirmation/cancellation, moderation replay, notification ownership and completed-visit publication policy.
- [Verified run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011): 10/10 relational tests, 36 HTTP scenario requests and 360/360 measured read requests. No production data or paid provider calls.

> **RU:** SQL-лаборатория, проверка миграций, ограничений и конкурентной записи, реальные HTTP-сценарии, измерения API. Рабочая база не использовалась.

## 2026-12-13 — Reproducibility, browser regression and research

- Restored JavaScript quality gates and hardened public review rendering; synchronized the 270-asset provenance inventory without assigning unverified usage rights.
- Added local HTTP performance tooling, bilingual product tour, API recipes, threat model and searchable handbook.
- Locked npm dependencies, bundled Mermaid locally, and fixed desktop/mobile search paste and composition input.
- Executed a frozen MLP versus global threshold/Otsu comparison on 48 paired synthetic conditions; committed reproducible JSON and SVG.
- Added an isolated Chromium suite; [first run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012) passed eight tests, including 48 service-page visits across six locale/viewport combinations and review translation round-trip.
- Added community and release-center guidance. SQL migration application, authenticated deployed E2E and clinical/commercial acceptance remain separate; no new release tag is claimed.

> **RU:** Воспроизводимая сборка портала, исправление поиска, ML-эксперимент с реальными результатами, локальная браузерная регрессия, Community Hub и Release Center. Полная SQL и production-приёмка остаются отдельными.

## 2026-12-13 — GitHub portfolio presentation

- Rebuilt both README landing pages around concise product positioning, current English browser showcase, architecture and reproducible setup.
- Replaced historical gallery frames with 22 live captures from the public site, plus an animated eight-view desktop/mobile SVG and capture manifest.
- Added scoped GitHub Actions capture workflow and evidence policy; updated English case study with actual public and Studio screens.
- Live capture passed; full CI remains failing and authenticated acceptance is separate.

## 2026-12-13 — Documentation, Studio and catalogue

- Studio is in main: six image-led modules, five native-dialog workspaces, canonical Smile Meter, local layered WebGL, conceptual 3D twin, OLS forecast, trained synthetic MLP and separate six-image atlas.
- Hero preserves original artwork proportions. Fillings migration and fresh seeding supply missing catalogue slots 2/3 (3500/5000 RUB) while retaining administrator records.
- Bilingual references and [portfolio case study](docs/CASE_STUDY.md) updated. [Studio guide](docs/DENTAL_STUDIO.md) and [release evidence](docs/FINAL_RELEASE.md) distinguish code from verified deployment.
- No new release tag or production acceptance claim.

> **RU:** Актуализированы документация, описание 3D/ML, галерея, миграция Fillings и портфолио-кейс. Визуальная приёмка отдельно не подтверждена.

## 2026-12-10 — Portfolio 1.0 scope freeze (historical)

### Added
- Five-language legal center, shared branded footer, cookie preferences and accessible legal navigation.
- Versioned registration/booking acknowledgment, patient data requests and password-confirmed bounded account export.
- Marketing preference history (no campaign delivery), scoped administrative audit and managed Denta knowledge review.
- Read-only system health and fourteen database integrity signals, asset provenance and vendor registers.

### Changed
- Public image visibility, illustrative pricing disclosures, conditional completed-visit review badges, clinical claim wording and keyboard navigation.
- Privacy-aware chat retention, sensitive API cache protection and targeted provider-log minimization.
- Documentation now distinguishes portfolio demonstration from commercial clinic readiness.

### Release verification
- Feature packages through PR #199 merged. Its pull-request CI and CodeQL passed; production smoke on merge commit `c122b15f51bbee29833aeb4b4f1d02bfa14a16b4` passed.
- Final browser/visual acceptance and deployed-version verification remain separate; no claim of complete acceptance or an issued GitHub release tag.

> **RU:** Функциональность портфолио зафиксирована: правовой центр, экспорт данных, согласия, аудит, мониторинг, улучшения публичного интерфейса и защиты. Новые модули не планируются; финальная визуальная приёмка отдельно.

## 2026-11-12 — Free Render hosting option

### Added
- `render.yaml` Blueprint: the same container image on Render's free plan, using the existing external
  SQL Server (no data migration). Secrets are entered in the Render dashboard, never committed.
- Forwarded headers are trusted on Render (`RENDER=true`) or any proxy host with
  `ForwardedHeaders__Enabled=true`; without this, HTTPS login/registration were rejected as cross-origin.
- Step-by-step move guide in the deployment docs (EN/RU).

> **RU:** Добавлен бесплатный вариант хостинга на Render (тот же образ, та же база), исправлено
> доверие заголовкам прокси вне Vercel, инструкция по переезду в руководстве по развёртыванию.

## 2026-11-12 — Lower Vercel resource usage

### Changed
- Production smoke runs every 6 hours instead of hourly.
- Production E2E runs once a day and on demand; it no longer runs on every push, because pushes do
  not change production while Vercel Git deployments are paused.
- Both changes cut scheduled wake-ups of the Vercel container by roughly 5×, keeping Fluid Active CPU
  and provisioned memory within the Hobby plan.

> **RU:** Плановые проверки реже: smoke — раз в 6 часов, E2E — раз в сутки и вручную, без запуска
> на каждый пуш. Пробуждений контейнера Vercel примерно в 5 раз меньше.

## 2026-11-12 — Documentation experience

### Added
- Animated README hero, product showcase (real screens of the current build with a phone preview),
  architecture diagram with flowing data packets, section dividers and footer — pure SVG + CSS/SMIL,
  no external services, `prefers-reduced-motion` respected, readable without animation.
- Fresh screenshots in `docs/screenshots/*.webp` (home, services, doctors, contact route, mobile).
- This changelog.

### Changed
- README (EN/RU) restructured: feature cards, "What's new", stack badges, quality gates, collapsible
  setup/configuration, bilingual documentation index.
- API, architecture, security, developer, deployment, user and QA guides describe the current session,
  map, motion and caching behaviour.

> **RU:** Новая анимированная витрина README (баннер, экраны продукта, схема архитектуры), свежие
> скриншоты, переработанные README и руководства под текущее поведение системы.

## 2026-11-11 — Sign-in reliability, routes and motion

### Fixed
- **Patient sign-in across instances.** Logout bumped the account token version only in one instance's
  memory, so another Vercel instance rejected the next fresh login/registration and the patient was sent
  back to the home page. Logout now revokes only the current token id (`jti`).
- **Silent logouts on slow databases.** Token-version lookups that time out or hit a transient SQL error
  in production return a retryable `503` instead of `401`; the browser retries session bootstrap twice.
- **Lost early clicks in the header.** The language switcher and burger menu are wired before i18n and
  the session check; this also removes the race that failed the Production E2E language test.
- Header no longer blocks on the session check for up to 25 s; expired sessions restore the
  "Sign in / Sign up" buttons.
- Duplicate hover underline in the navigation; page-level horizontal scroll on phones; fixed-position
  mobile buttons displaced by an animated header.

### Added
- **In-page routes** on the contact page via the Yandex Maps widget (driving, walking, transit) and an
  "open in Yandex Maps / Navigator" link; the legacy Google embed was no longer framable.
- **Motion layer** (`motion.css`, `siteMotion.js`) on all public pages: reveals, hero particles, cursor
  glow and parallax, 3D card tilt with spotlight, ripple and shine, magnetic CTAs, counters, modal and
  menu animations, curtain reveal for photos, smooth page transitions.
- Symmetric desktop header grid (logo · centred menu · actions).
- `Cache-Control: no-cache` for HTML, JS, CSS and JSON so browsers revalidate via `ETag` after deploys.

> **RU:** Исправлен вход и регистрация пациента на нескольких экземплярах, медленная БД больше не
> разлогинивает, маршрут на карте прямо на странице (Яндекс.Карты), анимации на всём сайте,
> симметричная шапка, адаптив без горизонтальной прокрутки, исправлен E2E-тест переключателя языка.

## 2026-09-22 — Community files

- Contribution guidelines, public roadmap, issue templates and an animated README experience.

## 2026-09-17 — Responsive UI and Smile Meter

- Final responsive UI pass, Smile Meter and dashboard improvements; Gemini key-boundary CI fixes.

## 2026-09-07 … 2026-09-14 — Phase 0/1 hardening

- Shared strong-password policy, cross-role email uniqueness, database domain constraints.
- Same-origin protection for cookie API writes, Permissions-Policy header, safe link rendering.
- SQL-backed distributed rate limits for auth and appointments; super-admin access management.
- Managed Denta knowledge base with query ranking; configurable public clinic profile.
- Notification idempotency, bounded exports, resilient registration and status updates.
- Vercel container service, registry retention automation and migration fixes.

For the complete list see the [commit history](https://github.com/ViolettaNcl/DentalClinic/commits/main).
