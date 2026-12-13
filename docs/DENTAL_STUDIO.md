# Dental Studio — implementation reference

[Docs](README.md) · [Русский](DENTAL_STUDIO.ru.md) · [Open Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html)

Source snapshot: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 2026-12-13. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) failed at the JavaScript test step; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) and [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) passed. Smoke does not establish exact deployed revision, WebGL or visual acceptance. Migration application and a fresh full test run are not confirmed.

## Product and interface

Studio is in main, not a separate branch. The public educational page /pages/dental-studio.html is linked from Services and marked noindex. The emerald/gold hero uses original artwork as a CSS background with contain scaling. Six independent image covers form a responsive 3/2/1-column gallery. Five workspaces move their existing DOM into one native dialog; closing restores the node and focus. Smile Studio links to the canonical Smile Meter. Locales: EN, RU, FR, EL, AR, including RTL.

| Module | Interaction | Source |
|---|---|---|
| 3D Anatomy | FDI selection, orbit, zoom, cutaway, tissue visibility and fallback | anatomyViewer.js |
| Dental Passport | Fictional 32-position odontogram and visit timeline | studioModel.js, studioPage.js |
| Smile Studio | Existing cosmetic visualizer | /pages/services/cosmetic-treatments.html#smile-meter |
| Clinic Digital Twin | Perspective/top illustration, WebGL, SVG floor plan, selectable rooms | twinViewer.js |
| Analytics | Synthetic history, occupancy, forecast, MAE, chart/table | bookingML.js |
| Vision Lab | Six illustrative atlas images; independent segmentation experiment | visionNeural.js, visionWeights.js, visionPage.js |

## Browser evidence

The [Render screenshot run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210373) passed on 2026-12-13. Actual Studio views include ready-state anatomy/twin WebGL and separate atlas/experiment screens. [Screenshots and manifest](showcase/README.md). This is not complete functional, clinical or multilingual acceptance.

## Architecture

```mermaid
flowchart TD
 A[Services] --> B[Studio gallery]
 B --> C[Native dialog / five workspaces]
 B --> D[Canonical Smile Meter]
 C --> E[Local Three.js and GLBs]
 C --> F[Procedural six-room twin]
 C --> G[OLS synthetic forecast]
 C --> H[Phantoms and saved MLP weights]
```

All Studio-specific processing is in browser ES modules under wwwroot/assets/js/studio/. CSS order: dental-studio.css, dental-studio-next.css, dental-studio-layout.css. The last governs gallery and hero. No new clinical API, patient storage or paid AI provider.

Eight active layered GLBs map 32 FDI positions to representative arch/type combinations, not 32 unique scans. Eight Dundee surface models are retained. The renderer is local Three.js + Meshopt. Tissues are approximations. The twin models six fictional rooms, not a reconstruction of photographs or real facilities. [Asset provenance](DENTAL_STUDIO_ASSETS.md).

## ML

Booking model: OLS with seven weekday intercepts and common weekly slope. Fit on 28 synthetic observations; predict seven days. Validation trains on 21 and tests on 7 days.

| Measure | Synthetic value |
|---|---:|
| History total | 414 |
| Forecast total | 121 |
| Daily forecast | 16, 19, 18, 21, 23, 14, 10 |
| Holdout MAE | 0.00 |
| Seasonal baseline MAE | 1.00 |

Vision: MLP 5–10–1, tanh/sigmoid, weighted BCE and SGD; 48 training phantoms, 38400 sampled pixels, 12 epochs, 12 disjoint validation phantoms. Stored IoU 85.59%, Dice 92.23%, precision 96.40%, recall 88.42%. These are synthetic metrics, not clinical accuracy. The imaging atlas (panorama, CBCT, mask, overlay, jaw, intraoral) is independently generated; it is not model input, paired ground truth or model output. [Training record](DENTAL_VISION_TRAINING.md).

## Development and acceptance

Start the application against a test database.

```sh
npm ci
npm run test:js
node scripts/train-dental-vision.mjs
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

Retraining regenerates checked-in weights. Set environment variables separately in PowerShell. These browser suites are opt-in. Inspect actual WebGL, tissue switches, room selection, keyboard focus, 320–1920px layouts, five locales, reduced motion and price hydration. No real patient uploads, clinical predictions or live clinic telemetry.

[QA](QA_CHECKLIST.md) · [Fillings](DENTAL_STUDIO_FILLINGS_FIX.md) · [Deployment](en/DEPLOYMENT.md)
