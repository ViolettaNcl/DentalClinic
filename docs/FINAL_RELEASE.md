# DentalClinic — portfolio acceptance and release evidence

The 2026-12-10 core baseline was frozen; Studio was subsequently added to main. This is a feature-complete portfolio demonstration, not an authorization to operate a clinic or a claim that all acceptance gates passed.

## SQL registry incident and release gate hardening — 2026-12-14 UTC

[SQL run 49358327609](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49358327609) failed during the pinned image pull with a connection reset before the SQL server or tests started. This is an infrastructure failure, not a passing SQL test or a demonstrated application regression. The corrective branch adds bounded identical-digest retries, explicit digest verification and a pull evidence artifact. Release preflight v2 validates required jobs and attempts, fresh public observations and stable main; it cannot report final eligibility solely from green workflow conclusions. Corrected [PR #223 CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49374509502), [SQL Lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49374509501), CodeQL and portal all passed. Merged as [367fd01](https://github.com/ViolettaNcl/DentalClinic/commit/367fd01c3c8e26985978f74de553a5e7e6f3c8f5). Its [main CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49375106904) and [main SQL Lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49375106898) also passed. The main SQL artifact (ID 16801736717) records a verified pinned digest on attempt 1, checkout SHA 367fd01c3c8e26985978f74de553a5e7e6f3c8f5, 11/11 SQL tests, 36 HTTP scenario requests, 360 sequential and 480 concurrent measured successes, and two browser scenarios. The five fake-command retry tests covered retries and digest rejection independently; the actual registry pull did not require a retry.

| Route at 8 in flight | P95 (ms) | Successful requests/s |
|---|---:|---:|
| /health | 20.914 | 1224.116 |
| /api/clinic/profile | 3.923 | 2687.272 |
| /api/doctor | 6.388 | 1640.811 |
| /api/service | 8.056 | 1327.001 |

Isolated local fixture only. This table is extracted from the retained main artifact, not a production SLA. The new revision-bracketed smoke requires exact SHA before and after the public probes; it must pass for its own main revision. Pages publication and the actual versioned release still remain separate.

## Exact deployment and handbook build — 2026-12-14 UTC

- [PR #221](https://github.com/ViolettaNcl/DentalClinic/pull/221), merged as [776926e](https://github.com/ViolettaNcl/DentalClinic/commit/776926ecd62fe3993b2337a083c84004806d923e): [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49356779178) passed 526 .NET and 317 JS tests, including revision endpoint contracts and Docker build provenance. SQL Lab, CodeQL and documentation checks passed.
- [Main Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49357360261): live health and two consecutive exact revision matches for 776926ecd62fe3993b2337a083c84004806d923e on December 14. This is historical evidence for that SHA, not a claim that every newer main revision is already deployed.
- [PR #222](https://github.com/ViolettaNcl/DentalClinic/pull/222), merged as [5848335](https://github.com/ViolettaNcl/DentalClinic/commit/5848335f605c60adf6c7fd9e3492829c8b89a215): [portal build](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49357493836) verified the static revision marker and browser acceptance; actual Pages deploy and public verification were skipped. Repository Pages metadata was disabled when inspected. Enable Pages and run its manual publication workflow before claiming the public portal is live.

No production patient data or paid AI services were exercised; the exact newest revision and owner-approved versioned release still require their own gates.

## Dependency and concurrent-load acceptance — 2026-12-14 UTC

| Evidence | Verified result |
|---|---|
| [Security PR #219](https://github.com/ViolettaNcl/DentalClinic/pull/219), merged as [958f344](https://github.com/ViolettaNcl/DentalClinic/commit/958f34469fea93bd5697bca58161a087137e565a) | [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49353615358): no NU1900–NU1905 findings in logs, both container runtimes 10.0.16, 518 .NET and 308 JS tests; SQL, CodeQL and portal passed. |
| [Load PR #220](https://github.com/ViolettaNcl/DentalClinic/pull/220), merged as [8cd27cb](https://github.com/ViolettaNcl/DentalClinic/commit/8cd27cb2a60e04c8d48e91d371b88fa9934683eb) | [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235136): 518 .NET and 313 JS tests; [SQL lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235352): 11 SQL tests, 36 HTTP scenario requests, 360 sequential and 480 bounded concurrent measured reads, 2 Chromium journeys. |
| [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235129) and [documentation portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49354235111) for PR #220 | Passed. |

[Dependency policy](DEPENDENCY_SECURITY.md) · [Concurrent load methodology](CONCURRENT_LOAD_LAB.md) · [Deployment revision verification](DEPLOYMENT_REVISION.md).

The new load test is a bounded local concurrency smoke test, not production capacity or a sustained soak test. These are PR results; the actual current Render revision, Pages publication, and final tag remain separate gates. The historical NuGet warning below refers to the previous unpatched baseline.

## Local authenticated browser and recovery acceptance — 2026-12-13 UTC

[PR #218](https://github.com/ViolettaNcl/DentalClinic/pull/218), tested head `6e1821b`:

| Evidence | Verified result |
|---|---|
| [SQL lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054) | 11/11 SQL tests, including checksum backup/restore and DBCC CHECKDB; 36 HTTP scenario requests; 360/360 measured reads; authenticated Chromium 2/2 (eight named journey steps plus keyboard cancellation) |
| [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127055) | 518 .NET and 308 JS tests; build passed |
| [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127042) | Passed |
| [Static browser](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127039) | Passed |
| [Portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127079) | Passed |

[Authenticated lab](AUTHENTICATED_BROWSER_LAB.md) · [Recovery lab](RECOVERY_LAB.md). Synthetic loopback only. No production recovery policy, current Render revision, actual Pages publication, or commercial clearance established. NuGet restore reports a moderate-severity advisory for System.Security.Cryptography.Pkcs 9.0.11; passing CodeQL is not dependency clearance.

## SQL and HTTP acceptance — 2026-12-13

[PR #217 SQL Server integration lab](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011), head `7c935e3`: 10/10 SQL tests, 36 actual loopback HTTP scenario requests and 360 measured public reads with no errors. Fresh/upgrade paths, constraints, lock timeout recovery, concurrent booking, confirmation/cancellation, patient/admin cookies and moderation/notification ownership were exercised on disposable SQL Server 16.0.4225.2. [Full evidence and limits](SQL_SERVER_LAB.md). Current production data, deployed migrations and authenticated browser journeys were not exercised.

## Additional verified engineering evidence — 2026-12-13

| Evidence | Result |
|---|---|
| [Main after PR #210](https://github.com/ViolettaNcl/DentalClinic/commit/199be7c1056f0b5c17df31f708e7d120878895e4) | [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158016258), [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158016467), [portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158016524), [smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158016306) passed |
| [CI on c957848](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158224569) | .NET 518/518; JS 306/306; application/container build and migration discovery passed |
| [CodeQL on c957848](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222917) | Passed |
| [Research evidence](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222898) | Reproduced frozen synthetic report and SVG; three methods, 48 conditions |
| [Local browser regression](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012) | 8/8 tests, 48 service-page visits, five languages, review round-trip, no real backend |
| [Portal on c957848](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158222868) | Strict build and browser checks passed |

The research and browser results above refer to PR #216 head `c957848`. See [Release Center](RELEASE_CENTER.md). GitHub Pages publication, migration application on SQL Server, real deployed authenticated acceptance and clinical/commercial approval remain separate.

## Verified quality-gate repair — 2026-12-13

[PR #209](https://github.com/ViolettaNcl/DentalClinic/pull/209), tested head `7f60242`, merged as [8451e1e](https://github.com/ViolettaNcl/DentalClinic/commit/8451e1e362aff2c5e917c060c1cf59a2ddb59465).

| Evidence | Verified result |
|---|---|
| [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656783) | Application/container build, EF migration discovery; .NET 518/518; JS 297/297 |
| [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656775) | Passed |
| [Documentation portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656756) | MkDocs build and browser acceptance passed, including seven architecture diagrams and eight added pages |
| Media inventory | 270 Git objects; 54 newly inventoried paths remain unverified for rights |
| Local performance tooling | Four fixture tests passed; no production latency measurements claimed |

Results belong to the PR head, not an assertion that the merge SHA is running on Render. SQL Server migration application, full deployed E2E and the new dedicated review browser spec are not established by these checks. The documentation portal build is not proof of public Pages deployment.

## Historical failing CI baseline — 2026-12-13

[CI for b092a91](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49144081707) passed application build, container build, EF migration discovery and .NET test steps. JS: 286 passed, 4 failed of 290. [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49144081716) and [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49144081679) passed. The four JS contracts and SQL/browser acceptance gaps are mapped in the [test strategy](TEST_STRATEGY.md). Documentation changes do not repair test failures.

## Current browser showcase — 2026-12-13 17:44 UTC

| Evidence | Result |
|---|---|
| [Live capture workflow](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210373) | Passed; 22 screenshots, no optional workspace capture failures |
| [Capture manifest](showcase/manifest.json) | English interface, 1280×800 desktop, 390×844 mobile; 23 recorded normalized HTML/static-source checks |
| WebGL | Anatomy and Clinic Twin reached ready state in the captured browser |
| Vision Lab | Illustrative atlas and independent synthetic inference experiment captured |
| [Published screenshot commit](https://github.com/ViolettaNcl/DentalClinic/commit/f61d90af36af024e4e1d8ed3c717469bda87d519) | Actual browser files, animated SVG, README and case study updated |
| [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210493) | Failed; not a green release |
| [Previous CI log](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49141853420) | Four JS failures: asset provenance, Doctors banner contract, review-renderer escaping contract, service pricing alignment contract |
| Authenticated workflows / migration | Not exercised or verified by the public screenshot run |

A screenshot is not an assertion that every UI element is defect-free. Full multilingual E2E, backend revision identity, admin/patient synthetic-account flows and migration application remain open. No real patient records were used. Earlier evidence below is historical.

## Earlier source snapshot

Source snapshot: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 2026-12-13. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) failed at the JavaScript test step; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) and [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) passed. Smoke does not establish exact deployed revision, WebGL or visual acceptance. Migration application and a fresh full test run are not confirmed.

Studio and Fillings opt-in E2E were not executed in this update. No release tag created.

## Historical evidence — 2026-12-10

| Gate | Result |
|---|---|
| PR #199 system monitoring / audit expansion | Merged into main |
| PR #199 CI | Passed ([run 48617793496](https://github.com/ViolettaNcl/DentalClinic/actions/runs/48617793496)) |
| PR #199 CodeQL | Passed ([run 48617793284](https://github.com/ViolettaNcl/DentalClinic/actions/runs/48617793284)) |
| Main merge commit | [c122b15f51bbee29833aeb4b4f1d02bfa14a16b4](https://github.com/ViolettaNcl/DentalClinic/commit/c122b15f51bbee29833aeb4b4f1d02bfa14a16b4) |
| Main production smoke | Passed ([run 48618732587](https://github.com/ViolettaNcl/DentalClinic/actions/runs/48618732587)) |
| Main CI / CodeQL after merge | Not yet completed at preparation |
| Direct live browser inspection | Not verified: network access unavailable in authoring environment |
| Updated visual screenshots / authenticated end-to-end flows | Not independently verified |
| GitHub version tag / release | Not created by this documentation change |

Smoke proves only the checks in that workflow; it does not prove pixel-perfect appearance or the exact deployed revision.

## Finite final acceptance checklist

- [ ] Verify Render serves the intended main revision and health is healthy.
- [ ] Desktop and mobile: home, catalogue, eight service pages, doctors, about, contacts, legal center and footer. Verify image loading, spacing, no overlap, motion, keyboard and five locales including RTL.
- [ ] Synthetic account: register, login, book, view, reschedule/cancel and logout; admin: review booking, schedule, moderation and access gates; Denta: non-medical demo query and booking hand-off. Do not use real patient information.
- [ ] Verify full browser E2E on the deployed version. Update stale screenshots after inspecting actual output. Fix only reproducible blockers, then freeze.
- [ ] Record passing evidence and publish a version tag/release if desired.

No further feature packages are required for portfolio acceptance. Real clinic usage needs separate operator, clinical, license, privacy, security, vendor and retention verification in [COMPLIANCE_RELEASE_GATE.md](COMPLIANCE_RELEASE_GATE.md). Unverified media rights remain a commercial-use blocker.

## Русское резюме

Основная версия 1.0 сохранена; Studio добавлена позже. Сведения ниже исторические. PR №199 объединён, его CI и CodeQL прошли, Production Smoke на коммите слияния успешен. Осталась только финальная браузерная приёмка, проверка фактической версии Render и актуальности скриншотов. Прямой доступ к Render в среде подготовки документа недоступен. Полный коммерческий запуск не входит в портфолио-релиз.

## Current acceptance extension

- [ ] Verify all five Studio workspaces, canonical Smile Meter, full artwork and responsive gallery.
- [ ] Verify Fillings data migration and live active prices.
- [x] Capture fresh public English desktop/mobile and Studio screenshots after selected source parity verification (see current browser showcase).
- [ ] Capture authenticated dashboards only using synthetic test accounts if needed.

Срез исходников: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 13.12.2026. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) завершился ошибкой на JS-тестах; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) и [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) успешны. Версия на Render, применение миграции, WebGL и визуальная приёмка отдельно не подтверждены.
