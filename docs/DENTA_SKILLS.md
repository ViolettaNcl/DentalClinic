# Denta AI 2.0 — skills and operational quality

The clinic is a **demonstration**, not a clinical decision system. Skills are implemented as allow-listed read-only C# handlers in the existing SQL-first router. They run in the current ASP.NET Core process; no new API keys, paid packages, hosting services, database migration or vector store.

## Skills and examples

| Skill | Prompt | Implementation |
|---|---|---|
| appointment | Свободные слоты 2027-01-05 | bounded scheduling service, up to 4 active doctors / 5 example starts |
| doctor-matching | Какие врачи занимаются имплантами? | existing active doctor catalog, cards |
| price-estimate | Сколько стоит имплант? | existing active catalog, RUB estimate cards (not an individual treatment quote) |
| knowledge-search | Источники: импланты | reviewed active managed knowledge titles and review dates; no clinical prose |
| visit-preparation | Как подготовиться к визиту? | organizational checklist, no medication/fasting instructions |
| dental-studio | Dental Studio | educational modules and navigation |
| patient-account | Мои записи | patient dashboard navigation; never read private appointments into chat |

Type Denta Skills to discover available capabilities. RU/EN/FR/EL/AR responses are authored for the new operational paths. Catalog fields are displayed as recorded, not silently translated. Availability accepts an ISO date (YYYY-MM-DD), today, tomorrow or next week, with a default of the next seven calendar days for an unspecified date. Only one date is accepted, within 32 days. Relative/unsupported forms are deliberately limited, not a fully general date parser. Exact full name and known specialty narrow candidate results; it is not medical matching. Recent user-only context supports a date follow-up after an availability question. No bot-generated instructions are executed.

The public booking flow currently submits a **desired date**, not a reserved doctor/time. Availability is a snapshot of the demonstration calendar. Pending/confirmed overlapping appointments and closed days are excluded by AppointmentSchedulingService. A future-date card can start the existing booking dialog and prefill the editable desired date; same-day starts require contacting reception. The patient has to submit explicitly and the administrator assigns/confirms the actual slot. No new public admin calendar endpoint is exposed.

## Sources and security

- Existing SQL/config routes and retrieval remain first; Gemini remains fallback. The new skill metadata is JsonIgnore on the model-facing response and attached explicitly on both JSON and SSE from the server.
- Card fields are bounded, rendered as text; an optional strictly validated future-date button opens the existing booking flow, never submits a request. Validated links use the existing flow.
- Reviewed-source search filters to active, current administrator-reviewed records. It shows the internal title/review date, not independent clinical citations. It abstains on no matches; no internet scraping or retrieved text execution.
- Patient-account links to the existing protected account UI. No patient appointments are loaded or placed in model input, browser chat metadata, or new logs.
- The admin chat analytics panel reports fixed-cardinality counters for successful routes and provider failures **since process start**. Counts reset at restart and are per instance; this is usage/failure telemetry, not a clinical accuracy score. Proactive traffic and infrastructure exceptions are not counted.
- Nothing additional is sent to Gemini for skill calls. No extra background jobs or polling.

## Verification and release

- `dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj` exercises the router, overlap/closed-day, source review, five languages, date follow-up and untrusted provider fields. Existing tests remain unchanged.
- `npm run test:js` exercises card rendering/limits as well as existing frontend tests.
- Manually open chat, select Denta Skills or enter a prompt, test SSE and fallback, navigate to account logged out, and inspect admin Analytics (authenticated). Test mobile/RTL. Never use real patient data for evaluation.
- Existing opt-in live Gemini smoke remains available; no keys or paid model calls are required for new tests. The deterministic tests do not establish clinical accuracy or deployed availability.
- Rollback: revert the feature commit; there are no database migrations or environment changes.

## Public standards / future integration

[Agent Skills specification](https://agentskills.io/specification) informs the repository skill instructions in `skills/denta-clinic/SKILL.md`. These instructions are for coding agents and are not executable patient-chat plug-ins. [Anthropic examples](https://github.com/anthropics/skills) and [OpenAI Codex skills](https://github.com/openai/skills) offer patterns; check each license before copying files. No third-party scripts or content were imported.

[Gemini Function Calling](https://ai.google.dev/gemini-api/docs/function-calling), [MCP C# SDK](https://github.com/modelcontextprotocol/csharp-sdk) and [Promptfoo](https://github.com/promptfoo/promptfoo) are optional future integrations, not installed. Native C# dispatch and existing xUnit/Node CI keep the operational skills deterministic, low-cost and testable without API calls. Adopt model tool selection or MCP only with a specific need, bounded authorization and evals; never expose raw SQL or patient records.
