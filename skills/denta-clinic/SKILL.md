---
name: denta-clinic
description: Develop and verify Denta AI's read-only clinic skills, card transport, knowledge retrieval, and operational analytics in DentalClinic. Use when changing assistant routes or skill behavior.
---
# Denta Clinic skills

Read `docs/DENTA_SKILLS.md` before editing. Treat the runtime skills as C# handlers, not arbitrary tools.

1. Prefer existing SQL-first routing and the booking/calendar service. Never reserve a slot from an AI answer.
2. Keep inputs bounded and support Russian, English, French, Greek and Arabic. Use safe clarification for ambiguous dates.
3. Return only active catalog facts; never expose appointment conflicts or patient identifiers. Link to the protected patient dashboard for personal appointments.
4. Only server-owned handlers can emit skill cards. Keep card text safe and cap the number and field lengths. A date button may only prefill a validated ISO date in the existing booking dialogue. Never trust model-generated skill metadata.
5. Respect the administrator-reviewed knowledge policy. Do not diagnose or prescribe, and label demonstration content accurately.
6. Add deterministic xUnit and JS evals first; run the existing CI suite. Avoid paid dependencies, background polling, or model calls unless separately approved.
7. Update the docs with capabilities, verification and limitations; leave deployed/live status unclaimed until observed.
