# Test strategy and quality evidence

[Project README](../README.md) · [Русский](TEST_STRATEGY.ru.md) · [QA checklist](QA_CHECKLIST.md)

## 1. Scope and evidence

Verify observable behavior, domain invariants, access boundaries, data integrity and browser journeys. A checked-in test is not a passing test; a successful smoke run is not complete acceptance.

Historical source baseline: `b092a91`, 2026-12-13. [CI run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49144081707): build, container, migration discovery and .NET steps passed; JavaScript **286/290**, four failures. This is a run result, not coverage.

Verified repair baseline: PR #209 head `7f60242`, [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656783): **518/518 .NET**, **297/297 JS**; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656775) and [Documentation portal](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49153656756) passed. The dedicated review-renderer Playwright spec is checked in but was not executed by those workflows. Full SQL Server and deployed E2E acceptance remain separate.

Additional evidence: [Local browser regression #49158223012](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012) ran the dedicated review test, six pricing scenarios across eight pages and an isolation test: 8/8 passed. See [local browser lab](LOCAL_BROWSER_REGRESSION.md) and [Research Lab](RESEARCH_LAB.md). This does not replace authenticated or SQL acceptance.

Real relational evidence: [SQL Server lab #49162607011](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011) passed 10/10 SQL tests, 36 actual local HTTP requests and 360 measured reads. The separate [SQL Lab](SQL_SERVER_LAB.md) establishes the tested synthetic migration/constraint and HTTP concurrency behavior, not production schema or full authenticated browser acceptance.

## 2. Test layers (historical file-count snapshot)

| Suite | Source files | Scope |
|---|---:|---|
| xUnit Unit | 59 | Policies, services, models and invariants |
| xUnit Integration | 27 | HTTP, authorization and test-host scenarios |
| Live provider | 1 | Optional provider check, not default acceptance |
| Node | 77 | JS logic and source contracts |
| Playwright | 13 | Chromium/Pixel 7 browser journeys |

File counts are not test counts. EF InMemory cannot establish SQL Server locking, relational constraints or migration correctness.

## 3. Risk-based traceability

| Area | Expected behavior | Representative tests |
|---|---|---|
| Session and ownership | Wrong role/owner denied; revoked token rejected; temporary DB failure distinguished from logout. | [AuthControllerTests.cs](../DentalClinic.Tests/Integration/AuthControllerTests.cs) · [DatabaseFailureSemanticsTests.cs](../DentalClinic.Tests/Unit/DatabaseFailureSemanticsTests.cs) · [sessionTermination.test.js](../tests/js/sessionTermination.test.js) |
| Booking consistency | Reject overlap, invalid status transition and wrong owner; confirm only with doctor/time. SQL race must also be exercised on SQL Server. | [AppointmentSchedulingGuardTests.cs](../DentalClinic.Tests/Integration/AppointmentSchedulingGuardTests.cs) · [AppointmentStatusesTests.cs](../DentalClinic.Tests/Unit/AppointmentStatusesTests.cs) · [AdminAppointmentUpdateIntegrityTests.cs](../DentalClinic.Tests/Integration/AdminAppointmentUpdateIntegrityTests.cs) |
| Catalogue and pricing | Only active slots public; missing Fillings slots added without overwriting existing records; conversion remains display-only. | [ServiceCatalogIntegrityTests.cs](../DentalClinic.Tests/Integration/ServiceCatalogIntegrityTests.cs) · [DbSeederConcurrencyTests.cs](../DentalClinic.Tests/Unit/DbSeederConcurrencyTests.cs) · [serviceDetailPricing.test.js](../tests/js/serviceDetailPricing.test.js) · [fillings-prices.spec.js](../tests/e2e/fillings-prices.spec.js) |
| Reviews and notifications | Completed visit eligibility, safe rendering, moderation commit ordering and bounded reads. | [ReviewControllerValidationTests.cs](../DentalClinic.Tests/Integration/ReviewControllerValidationTests.cs) · [ReviewNotificationCommitOrderTests.cs](../DentalClinic.Tests/Unit/ReviewNotificationCommitOrderTests.cs) · [reviewAttributeSafety.test.js](../tests/js/reviewAttributeSafety.test.js) |
| Denta and paid providers | Typed response, local-link policy, safety filters, origin and quota checks; no clinical accuracy claim. | [DentaStructuredSseContractTests.cs](../DentalClinic.Tests/Unit/DentaStructuredSseContractTests.cs) · [DentaRegressionMatrixTests.cs](../DentalClinic.Tests/Unit/DentaRegressionMatrixTests.cs) · [DistributedPaidApiQuotaTests.cs](../DentalClinic.Tests/Unit/DistributedPaidApiQuotaTests.cs) |
| Privacy and access | Own export/request only, administrator privilege checks and scoped audit. | [PrivacySelfServiceTests.cs](../DentalClinic.Tests/Integration/PrivacySelfServiceTests.cs) · [AdminAccessControllerTests.cs](../DentalClinic.Tests/Integration/AdminAccessControllerTests.cs) · [ComplianceAuditTests.cs](../DentalClinic.Tests/Integration/ComplianceAuditTests.cs) |
| UI and localization | Translation parity, RTL, public accessibility, images and responsive layout. | [i18nParity.test.js](../tests/js/i18nParity.test.js) · [publicImageIntegrity.test.js](../tests/js/publicImageIntegrity.test.js) · [compliance-accessibility.spec.js](../tests/e2e/compliance-accessibility.spec.js) · [production.spec.js](../tests/e2e/production.spec.js) |
| Studio | Representative FDI, deterministic synthetic model behavior, real WebGL, modal and atlas separation. | [dentalAnatomyViewer.test.js](../tests/js/dentalAnatomyViewer.test.js) · [dentalBookingML.test.js](../tests/js/dentalBookingML.test.js) · [dentalVisionNeural.test.js](../tests/js/dentalVisionNeural.test.js) · [dental-studio-preview.spec.js](../tests/e2e/dental-studio-preview.spec.js) |
| Maintenance and health | Idempotent reminders, access-restricted diagnostics, health endpoint and no automatic repair. | [MaintenanceReminderIdempotencyTests.cs](../DentalClinic.Tests/Integration/MaintenanceReminderIdempotencyTests.cs) · [SystemHealthAccessTests.cs](../DentalClinic.Tests/Integration/SystemHealthAccessTests.cs) · [HealthEndpointTests.cs](../DentalClinic.Tests/Integration/HealthEndpointTests.cs) |

## 4. Reproduction

Configure a dedicated test environment using the [developer guide](en/DEVELOPER_GUIDE.md). Do not run mutation scenarios against a real clinic.

```bash
dotnet restore DentalClinic.Tests/DentalClinic.Tests.csproj
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj -c Release
npm install
npm run test:js
npx playwright install chromium
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

PowerShell: set `$env:BASE_URL='http://localhost:5192'` and `$env:DC_STUDIO_PREVIEW='1'`, then execute the Playwright command. E2E defaults to public Render; some assertions expect the canonical public URL. Use targeted specs for local investigation. Failure traces may contain sensitive input; inspect before sharing.

## 5. Regression repair and verification

The historical CI reported four failing contracts. The quality-gate repair adds the following code and test changes:

| Contract | Investigation |
|---|---|
| Public asset provenance | 270 exact Git blobs, 54 added unverified entries, deterministic inventory synchronization and tests. |
| Doctors banners | Preserve original approved PNGs and assert the current independent emerald WebP finale. |
| Review renderer escaping | Renderer owns escaping directly, no bootstrap patch; test literal-text translation round-trip in Chromium. |
| Detail pricing alignment | Assert the current four-region subgrid, fallback alignment and full wrapping amounts. |

The full JS suite, CI and documentation portal acceptance passed at the verified repair baseline above. Run the dedicated review browser spec and deployed E2E independently; re-run CI for subsequent code changes. Run `npm run assets:check` after staging asset changes.

## 6. Release acceptance

- SQL Server: fresh database, upgrade of test copy, concurrent booking, Fillings migration and tested restore.
- Browser: 320–1920px, five languages, RTL, keyboard, WebGL/provider failure and slow network.
- Synthetic accounts: separate patient, admin and super-admin; positive and negative authorization scenarios.
- Record SHA, environment, time, commands, results and sanitized artifacts.

See [release evidence](FINAL_RELEASE.md). No coverage percentage or clinical validation is claimed.
