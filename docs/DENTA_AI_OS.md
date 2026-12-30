# Denta AI OS — integrated demo and operator features

## Public experience
- Denta understands explicit RU/EN/FR/EL/AR commands such as “Show tooth 26 pulp”, “Open Vision Lab”, “Open Clinic Twin”, “Open Dental Passport”, “Show forecast”, and “Take a tour”. The server builds a fixed same-origin link; the user selects it. No model-supplied action is executed. Browser validates the panel, optional FDI tooth and layer again. Voice input uses the existing chat microphone.
- Dental Studio's Denta AI OS deck opens individual modules or an explicit five-step guided tour. Existing WebGL assets and lazy-loading behavior are retained.
- Clinic Twin: FIFO discrete time simulation with 6–30 synthetic arrivals, 1–2 treatment places, 30/45/60-minute visits and a 15-minute clock from 09:00 to 19:00. Adjust inputs, scrub time, see room/queue status, daily average wait among started visits, utilization and unfinished work. This is separate from the conceptual floor model and the existing synthetic booking forecast: no actual staff schedule or patient data is involved.
- Public Dental Passport: 32-tooth fictional odontogram, all/selected-tooth timeline filtering, fictional reminder and user-invoked browser print/PDF.
- Authorized patient history: adds a chronological view of one's already loaded appointment records and next upcoming appointment; explicit print/PDF excludes comments, contacts, IDs and diagnoses. Existing authorization and notifications remain intact. No real tooth chart is inferred from appointment data; that requires a separately designed clinical record workflow.
- Vision Lab: existing saved MLP compared to a classical intensity threshold on the **same generated phantom**, adjustable threshold and noise, IoU/Dice/precision/recall and confusion counts, existing training loss history. Ask Denta “Explain Vision metrics” for deterministic educational definitions and a link back to the lab. No image uploads, clinical inference, retraining in the browser or medical claims.

## Admin-only Command Center
Extends the existing authenticated chat analytics response. Fixed route counts, local/Gemini successful responses and known provider failures, elapsed mean (route only; each sample capped at 10 minutes), managed heap estimate (not total host RAM or Render bandwidth), five deterministic diagnostics. All counters are per-process and reset on restart. Refresh is manual; no background polling. Diagnostics are lightweight checks, not clinical or model quality scores.

## Cost and security
No subscription, new services, database migration, new API credentials or new external model calls. All lab computation is bounded locally. Existing paid-API quota, role/ownership guards, structured reply and booking confirmation remain unchanged. Print uses the browser's native print dialog (select Save as PDF), with no new server endpoint.

## Verification
Run `dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj`, `npm run test:js`, `npm run test:browser:local`. New tests exercise allow-listed multilingual commands, invalid input, metrics categories, queue conservation, same-sample comparison, private-field minimization, deep-link and mobile RTL interactions. Distinguish CI verification from deployed live site verification. Rollback by reverting the combined feature commit; no schema/config migration.
