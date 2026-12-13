# Interactive product tour

[Handbook](README.md) · [Русский](PRODUCT_TOUR.ru.md) · [Case study](CASE_STUDY.md)

Explore DentalClinic as a product before reading the implementation. The [public demo](https://dental-clinic-vjux.onrender.com/) may need a cold start. Use read-only interactions on the public deployment; never submit real personal or medical details. Write scenarios belong to a disposable local environment.

| Stop | Open | What to inspect | Engineering follow-up |
|---|---|---|---|
| 1 — Discovery | [Home](https://dental-clinic-vjux.onrender.com/) | Navigation, responsive layout and locale switch | [Product map](PRODUCT_MAP.md) |
| 2 — Catalogue | [Services](https://dental-clinic-vjux.onrender.com/pages/services.html) | Service categories, reference prices and currency presentation | [API reference](en/API.md) |
| 3 — Doctors | [Doctors](https://dental-clinic-vjux.onrender.com/pages/doctors.html) | Public profiles and booking entry point; stop before submission | [Booking integrity](cookbook/booking-integrity.md) |
| 4 — Contact | [Contact](https://dental-clinic-vjux.onrender.com/pages/contact.html) | Map and route UI; geolocation is optional | [Security](en/SECURITY.md) |
| 5 — Studio | [Dental Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html) | Select a workspace, keyboard focus, 3D fallback, synthetic analysis | [Studio reference](DENTAL_STUDIO.md) |

## Local demo playground

Use [Quick start](../README.md#quick-start) with an isolated SQL database and example configuration. Create synthetic patient accounts; an administrator must be provisioned by the operator. There are no shared demo credentials. Disable optional paid providers or supply isolated test credentials only. Never copy a production database.

| Scenario | Expected observation |
|---|---|
| Create a valid guest request and confirm it as local admin | CRM and availability reflect the change |
| Attempt a conflicting booking for the same doctor and time | Conflict is rejected; no duplicate reservation |
| Read a patient notification and refresh | Durable read state remains consistent |
| Try a second patient's private route using the first patient's session | Access denied, no private record disclosed |
| Switch to Arabic and resize | RTL navigation remains usable without horizontal overflow |
| Run a generated phantom in Studio | Synthetic result with non-clinical scope label |

These are guided scenarios, not a claim that each was executed for this documentation update. [API recipes](API_RECIPES.md) help reproduce the read and session paths. [Test strategy](TEST_STRATEGY.md) describes formal verification.

## Evidence

[22 captured screenshots and manifest](showcase/README.md) · [Release evidence and limitations](FINAL_RELEASE.md). The capture manifest records selected public source parity, not identity of the complete deployed backend. The tour does not establish clinical readiness.
