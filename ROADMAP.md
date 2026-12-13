# DentalClinic maintenance and acceptance

[README](README.md) · [Studio](docs/DENTAL_STUDIO.md) · [Acceptance](docs/FINAL_RELEASE.md) · [Commercial gate](docs/COMPLIANCE_RELEASE_GATE.md)

The 1.0 core remains the baseline. The explicitly requested Studio extension is now implemented in main. See the current Studio guide.

## Remaining acceptance

- Resolve the recorded JavaScript CI failure; rerun CI for the intended revision.
- Verify Render serves the intended commit, migration and three Fillings prices.
- Verify Studio WebGL, six cards, five workspaces, atlas/experiment, charts, locales, RTL, reduced motion and mobile.
- Exercise synthetic patient/admin flows and Denta. Public English desktop/mobile and Studio screenshots were refreshed on 2026-12-13; capture authenticated views separately with synthetic test accounts if required.
- Record evidence before tagging or announcing a release.

Further expansion requires an explicit goal. Commercial use is a separate operator decision; Studio has no clinical diagnosis, real patient uploads or live telemetry.
