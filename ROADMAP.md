# DentalClinic maintenance and acceptance

[README](README.md) · [Studio](docs/DENTAL_STUDIO.md) · [Acceptance](docs/FINAL_RELEASE.md) · [Commercial gate](docs/COMPLIANCE_RELEASE_GATE.md)

The 1.0 core remains the baseline. The explicitly requested Studio extension is now implemented in main. See the current Studio guide.

## Remaining acceptance

- [x] Repair historical JavaScript regressions; CI passed in PR #209 and subsequent main builds.
- [x] Lock portal/npm dependencies, fix multilingual search and verify portal build (PR #210).
- [x] Run synthetic Research Lab comparison and local review/pricing browser suite; see [Research Lab](docs/RESEARCH_LAB.md) and [browser evidence](docs/LOCAL_BROWSER_REGRESSION.md).
- [x] Apply migrations to disposable SQL Server, verify tested fresh/upgrade paths and concurrent booking; measure local public API performance on seeded fixtures ([SQL Lab](docs/SQL_SERVER_LAB.md)).
- [x] Exercise synthetic patient/admin HTTP journeys in the local SQL lab.
- [x] Verify checksum backup and restore to a fresh synthetic database ([Recovery Lab](docs/RECOVERY_LAB.md)); actual backup policy and RPO/RTO remain operator tasks.
- [x] Complete local [authenticated Chromium acceptance](docs/AUTHENTICATED_BROWSER_LAB.md): 2/2 on PR #218; verify deployed identity separately.
- Publish the documentation portal only after GitHub Pages configuration is verified.
- Verify Render serves the intended commit, migration and three Fillings prices.
- Verify Studio WebGL, six cards, five workspaces, atlas/experiment, charts, locales, RTL, reduced motion and mobile.
- Exercise synthetic patient/admin flows and Denta. Public English desktop/mobile and Studio screenshots were refreshed on 2026-12-13; capture authenticated views separately with synthetic test accounts if required.
- Record evidence before tagging or announcing a release.

Further expansion requires an explicit goal. Commercial use is a separate operator decision; Studio has no clinical diagnosis, real patient uploads or live telemetry.
