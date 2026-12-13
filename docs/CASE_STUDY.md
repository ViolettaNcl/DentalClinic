# DentalClinic — Engineering a modern dental experience

**Full-stack portfolio case study | December 2026**

[Live demo](https://dental-clinic-vjux.onrender.com/) · [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) · [Source](https://github.com/ViolettaNcl/DentalClinic) · [Technical documentation](README.md)

![Dental Studio concept artwork](../wwwroot/assets/images/dental-studio/studio-hero.webp)

*Generated concept artwork used in the Studio background, not a screenshot.*

## The challenge

Build a coherent dental-service experience spanning discovery, appointment requests, patient self-service, clinic administration and an educational technology showcase, while keeping security, accessibility and privacy boundaries explicit.

## The solution

A modular ASP.NET Core 10 application with EF Core, SQL Server, a vanilla JavaScript frontend, five locales and RTL support. The core product combines public services and pricing, doctor profiles and maps, patient sessions, booking, administration, notifications and the Denta assistant. Studio extends the portfolio with local WebGL and synthetic machine learning without mixing demo records with patient operations.

## Product showcase

<!-- case-showcase:start -->
![DentalClinic live showcase](showcase/showcase.svg)

*Actual public English browser captures; see [capture manifest](showcase/manifest.json) for provenance.*

### Home

| Desktop | Mobile |
|---|---|
| ![Home](showcase/home-desktop.jpg) | ![Home mobile](showcase/home-mobile.jpg) |

### Services

| Desktop | Mobile |
|---|---|
| ![Services](showcase/services-desktop.jpg) | ![Services mobile](showcase/services-mobile.jpg) |

### Doctors

| Desktop | Mobile |
|---|---|
| ![Doctors](showcase/doctors-desktop.jpg) | ![Doctors mobile](showcase/doctors-mobile.jpg) |

### Contact

| Desktop | Mobile |
|---|---|
| ![Contact](showcase/contact-desktop.jpg) | ![Contact mobile](showcase/contact-mobile.jpg) |

### Dental Studio

| Desktop | Mobile |
|---|---|
| ![Dental Studio](showcase/studio-desktop.jpg) | ![Dental Studio mobile](showcase/studio-mobile.jpg) |

### Fillings

| Desktop | Mobile |
|---|---|
| ![Fillings](showcase/fillings-desktop.jpg) | ![Fillings mobile](showcase/fillings-mobile.jpg) |

### Cosmetic Treatments

| Desktop | Mobile |
|---|---|
| ![Cosmetic Treatments](showcase/cosmetic-desktop.jpg) | ![Cosmetic Treatments mobile](showcase/cosmetic-mobile.jpg) |

### Dental Studio modules

| Desktop | Mobile |
|---|---|
| ![Dental Studio modules](showcase/studio-gallery-desktop.jpg) | ![Dental Studio modules mobile](showcase/studio-gallery-mobile.jpg) |

### Studio workspaces

![anatomy](showcase/studio-anatomy.jpg)

![passport](showcase/studio-passport.jpg)

![twin](showcase/studio-twin.jpg)

![analytics](showcase/studio-analytics.jpg)

![vision](showcase/studio-vision.jpg)

![vision-experiment](showcase/studio-vision-experiment.jpg)
<!-- case-showcase:end -->

| User journey | Product implementation |
|---|---|
| Discover and compare | Public home, live service catalogue, doctor profiles, location and routing |
| Request an appointment | Guest flow and authenticated patient appointments |
| Operate the clinic | Admin booking, schedules, catalogue, moderation and analytics |
| Explore technology | Educational Studio, local 3D and synthetic ML |

## Visual direction — Dental Studio

These are separately generated assets from the current source, not screen captures or medical data.

| Anatomy concept | Clinic concept |
|---|---|
| ![Layered tooth concept](../wwwroot/assets/images/dental-studio/molar-hero.webp) | ![Clinic perspective concept](../wwwroot/assets/images/dental-studio/next/twin-perspective.webp) |
| **Analytics artwork** | **Vision atlas illustration** |
| ![Analytics visual](../wwwroot/assets/images/dental-studio/next/analytics-art.webp) | ![Panoramic concept](../wwwroot/assets/images/dental-studio/next/vision-panorama.webp) |

## Architecture and design decisions

```mermaid
flowchart LR
 U[Visitors and authenticated users] --> W[HTML CSS JS / five locales]
 W --> A[ASP.NET Core controllers]
 A --> S[Domain services / authorization]
 S --> DB[(SQL Server)]
 A --> P[Optional Denta integrations]
 W --> ST[Educational Studio]
 ST --> GL[Local WebGL and GLB]
 ST --> ML[Synthetic OLS and MLP]
```

- Modular monolith rather than premature microservices; server-side catalogue authority and guarded migrations.
- Role-separated patient/admin operations, JWT sessions, same-origin protection and operational diagnostics.
- Responsive galleries and native dialogs prevent dense technical workspaces from crowding the public page.
- Existing Smile Meter reused; no redundant simulator.
- Local WebGL assets and browser ML avoid new paid APIs for Studio.

## Demonstrated engineering outcomes

| Capability | Evidence in source |
|---|---|
| 3D anatomy | Eight layered GLBs, 32 representative FDI positions, tissue controls |
| Clinic twin | Six fictional rooms, selectable perspectives and actual procedural WebGL scene |
| Booking ML | OLS fitted to 28 synthetic days; seven-day forecast 121; holdout MAE 0.00 vs baseline 1.00 |
| Vision ML | 48 generated training phantoms, 12 epochs, 12 held-out phantoms; IoU 85.59%, Dice 92.23% |
| Pricing consistency | Fillings slot migration preserves administrator-managed records |
| Delivery | Docker, Render Blueprint, GitHub Actions, alternative Vercel configuration |

Metrics measure generated data only. No claims of improved clinical outcomes, real clinic performance or customer usage.

## Verification and next steps

Source snapshot: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 2026-12-13. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) failed at the JavaScript test step; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) and [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) passed. Smoke does not establish exact deployed revision, WebGL or visual acceptance. Migration application and a fresh full test run are not confirmed.

The [portfolio capture workflow](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210373) passed on 2026-12-13 at 17:44 UTC. It published 22 actual English UI screenshots (16 desktop/mobile public views and six Studio views), with 23 source parity checks in the [manifest](showcase/manifest.json). WebGL anatomy and twin reached their ready states, and the atlas and segmentation experiment were captured separately. The public contact strings retain configured Russian values where the application serves them. This is visual evidence for the captured pages and selected source files, not a full production acceptance test. For private dashboards use a test database and synthetic accounts only, not real patient information. See [QA](QA_CHECKLIST.md) and [release evidence](FINAL_RELEASE.md). This is a portfolio demonstration, not a clinically validated product or commercial launch authorization.

For reproducible visual evidence, see the [capture workflow](screenshots/README.md). Historical captures are retained only as archive material. The [subsequent CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210493) also failed; the known JavaScript failures are tracked in release evidence.
