# DentalClinic 2.0 — Studio / экспериментальная ветка

Stable 1.0 remains frozen. This opt-in portfolio expansion does not change patient, booking, authentication or database contracts.

## Implemented
- Public Studio linked from Services: five-language interface and RTL, original green/peach design tokens.
- Procedural 3D tooth geometry, FDI selection, rotations, zoom and schematic material layers; Canvas 2D painter projection of 3D coordinates, not a scan or WebGL engine.
- Read-only fictional dental passport with selected-tooth synchronization and sample visit timeline.
- SVG smile illustration with four illustrative shades, braces overlay and comparison slider. No photo upload or prediction.
- Conceptual isometric floor plan, selectable rooms and synthetic occupancy.
- Synthetic 28-day booking history and transparent seven-day seasonal baseline with accessible numeric table. Not trained AI.
- Vision Lab: synthetic grayscale images, adjustable noise and threshold, source/reference/prediction canvases, IoU, Dice, precision and recall. Classical segmentation only, no trained model or X-rays.
- No new third-party dependencies, paid keys, storage or real patient records.

## Test locally
```sh
node --test tests/js/dentalStudioModel.test.js tests/js/dentalVisionModel.test.js
npm run test:js
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js
```
For PowerShell set $env:BASE_URL and $env:DC_STUDIO_PREVIEW separately. Start the existing application first. Default production E2E deliberately skips the branch-only tests.

## Scope limits
Geometry is educational, approximate and uses simplified single-root silhouettes even for multi-root teeth. Smile and twin are illustrations; the twin is isometric, not a real-time spatial model. Forecast is a baseline, not AI. No real medical records, real clinic occupancy or treatment recommendation. Do not use this branch for clinical care.

## Next releases
1. Browser acceptance of Studio in all locales and mobile widths; independent accessibility check.
2. Dedicated doctor role, authorization and synthetic clinical workflow; schema migration and test fixtures.
3. Extend the research-only Vision Lab: validated licensing for de-identified or synthetic data, baseline segmentation metrics, local ONNX inference, no diagnostic output.
4. Real interactive WebGL twin / virtual tour with original licensed assets and a free-compatible runtime.
5. Analytics backtesting and model monitoring; PWA offline public educational content only, MFA and session management.
6. Versioned release and README screenshots after visual acceptance. No merge before review.

## Русское резюме
Отдельная экспериментальная студия: 3D-проекция зубов, демонстрационный паспорт, иллюстрация улыбки, изометрический план клиники и аналитика на синтетических данных. Медицинские функции не предназначены для реальных пациентов. Стабильная ветка main не изменяется.
