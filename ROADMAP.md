# DentalClinic maintenance policy

[README](README.md) · [Final acceptance](docs/FINAL_RELEASE.md) · [Commercial release gate](docs/COMPLIANCE_RELEASE_GATE.md)

## Portfolio 1.0: feature scope frozen (2026-12-10)

The existing public website, booking, patient/admin workspaces, scheduling, reviews, notifications, Denta AI, privacy and operational diagnostics constitute the portfolio product. Do not expand scope to odontograms, payments, PWA, new AI workflows or more dashboards just to increase feature count.

## Remaining acceptance, not new development

- Verify the deployed revision and the public desktop/mobile visual layout (including legal page, footer, five locales, RTL, photos and 3D assets).
- Run browser acceptance with synthetic accounts: registration, login, booking, patient history, admin workflow and Denta. Fix only reproducible release-blocking defects.
- Update showcase screenshots if they are outdated. Verify production CI, smoke and E2E; record evidence.

## Maintenance only

After acceptance, address reported defects, security updates, and broken integrations. Any feature expansion requires an explicit new project goal. Commercial use is a separate decision and is blocked by the documented operator/legal/clinical checks; do not treat demo feature completeness as commercial readiness.

Report issues via [GitHub Issues](https://github.com/ViolettaNcl/DentalClinic/issues) and security reports via [SECURITY.md](SECURITY.md).
