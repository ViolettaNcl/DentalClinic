# Hero artwork and Fillings prices
The existing emerald tooth artwork is shown as a background using contain, without vertical cropping or enlargement beyond its bounds. On phones the artwork occupies a responsive 3:2 background region and text begins below the subject. The remaining Studio modules are unchanged.

Fillings already had reference prices 3,500 and 5,000 RUB in its HTML, but only one catalogue slot was seeded. The detail-price manager correctly removes prices not present in the successful public API response. A one-time SQL migration supplies only missing slots 2 and 3 in existing databases, including checks for inactive rows. Fresh databases receive the same amounts from the seeder. Existing price rows, including slot 1, are not modified; the administrator retains control. No global static fallback overriding deliberate deactivation is introduced. The price remains a reference amount, not a quotation.

Source checks and regression tests added; migration execution and browser appearance on the deployed Render instance must be verified after deployment.

## Current contract

| SortOrder | Reference price |
|---|---:|
| 1 — Composite Filling | 2500–5000 RUB (unchanged) |
| 2 — Composite + Consultation | 3500 RUB |
| 3 — Comprehensive Treatment | 5000 RUB |

Migration 20261213001000_AddMissingFillingsPriceSlots inserts only missing slots, including checks for inactive rows, and leaves empty databases to DbSeeder. Down preserves records. A successful GET /api/service remains authoritative; a disabled service may have no displayed price. Confirm actual deployment and admin values. Source snapshot: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 2026-12-13. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) failed at the JavaScript test step; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) and [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) passed. Smoke does not establish exact deployed revision, WebGL or visual acceptance. Migration application and a fresh full test run are not confirmed.
