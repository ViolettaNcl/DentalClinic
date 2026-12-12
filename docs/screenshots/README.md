# Screenshot provenance and refresh

Files in this directory (home, services, doctors, contact, patient/admin dashboards and mobile views) are earlier repository captures. They are **not verified screenshots of the 2026-12-13 source revision**. The [English case study](../CASE_STUDY.md) labels them accordingly. Concept images from the Studio assets are never treated as screenshots.

## Capture current public UI

1. Confirm the exact deployed revision in Render (or use an approved local test deployment).
2. Install dependencies and Chromium, then execute:

```sh
npm ci
npx playwright install chromium
BASE_URL=https://dental-clinic-vjux.onrender.com VERIFIED_DEPLOYED_SHA=YOUR_CONFIRMED_40_CHARACTER_SHA node scripts/capture-portfolio.mjs
```

For PowerShell set BASE_URL and VERIFIED_DEPLOYED_SHA via environment variables separately. The script is designed to capture public desktop/mobile pages and five Studio workspaces, including a visible WebGL canvas check for anatomy and twin. It writes revision-specific files under current/ with a manifest. The supplied revision is an operator assertion, not automatically inferred from HTTP. Review every screenshot visually before linking it in the case study. Failure removes the partial set; no archive is silently replaced.

Capture authenticated dashboards separately using synthetic accounts in a test environment, without credentials or personal data in images. Review language, overlays, clipping, consent prompts and image integrity. No actual new captures were obtained during the documentation sync because the live endpoint was unreachable in the authoring environment. The capture script has not been run against the application.
