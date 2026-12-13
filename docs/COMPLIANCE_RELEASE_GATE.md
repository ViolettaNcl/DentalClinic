# Compliance release gate — DentalClinic

Status: draft engineering foundation; NOT a legal opinion, certification, or authorization to accept real patients. The public deployment is described as a live demo in README. Do not collect real personal/health data until the gates below are verified. No fake registration details or medical license numbers.

## Implemented in this branch
- Legal center in RU/EN/FR/EL/AR, footer links, optional Yandex Maps preference, symmetric controls and withdrawal, versioned choice with expiry. Optional analytics/advertising are not added.
- Registration acknowledgment and self-declared 18+ checkbox with version and UTC receipt on the patient row. Server enforcement switch: Compliance__RequireRegistrationAcknowledgment=true (mandatory before real use). Legacy records remain null; do not infer consent.
- Guest and chat booking acknowledgment with adult self-declaration, versioned server receipt, optional strict server enforcement and shortened scheduling-note prompt. Staff/legacy records remain null; real guardian workflow is still required.
- AI privacy warning, visible focus, skip link, improved primary button contrast, desktop submenu keyboard interaction, auth modal keyboard handling.
- Authenticated data-rights request queue with own history, super-admin review and explicit external review before closure. Guest contact remains unverified. No automatic deletion.

## Launch blockers — verify with operator and qualified counsel
1. Identify jurisdiction, controller/processor, legal name, registration, license, address, actual privacy contact and complaints route. Determine applicable local medical, consumer, privacy, advertising and accessibility rules. EU GDPR references are design guidance only, not a jurisdiction finding.
2. Approve privacy notice: purpose and lawful basis per field, health-data condition (if applicable), recipients, transfers, safeguards, retention for database/backups/logs, rights, authority contact. Do not equate accepting terms with health/marketing consent. Separate optional consent, timestamp and withdrawal.
3. Queue implemented; complete actual processing of access/deletion/correction requests, verified identity, deadlines, secure delivery, detailed audit, retention/legal-hold checks, backup expiration and revocation. No blind hard-delete of medical records. Establish verified contact for guests. 
4. Implement server-side guest/AI booking consent and guardian workflow, clarify age/jurisdiction, avoid collecting DOB unless required. Adult self-attestation is not verified identity.
5. No payment flow should be enabled until approved cancellation/refund policy, currency, full amount, taxes/fees and receipts are implemented. Catalog price verification and quote acceptance are required.
6. Verify all clinical claims, treatment outcomes, credentials, testimonials and pricing. Moderation alone does not establish a completed visit; require verified encounter before labeling reviews verified. Remove fabricated reviews, claims and sample business facts from public real-clinic deployment.
7. No marketing mail until explicit opt-in, unsubscribe link/token and suppression list are implemented; distinguish transactional reminders from marketing. Audit provider contracts.
8. Obtain stock/AI asset provenance, licenses/releases and attribution for every image, font and model; MIT repository license does not establish rights to third-party assets. Unverified assets must not be used commercially.
9. Complete WCAG 2.2 AA keyboard, screen reader, contrast, zoom, focus and alt-text review across all five languages and dynamic dashboards. Test no traps, labels, accessible errors, reduced motion and responsive layouts.
10. Complete actual deployed network/storage inventory and vendor agreements; ensure no tracking before opt-in. Security review, retention jobs, incident response, access control, backups, DPIA when applicable, penetration and browser tests.

## Initial third-party inventory (source inspection, not runtime audit)
| Integration | Exposure / mitigation |
|---|---|
| Yandex Maps | Contact iframe and route origin; optional consent gate; withdraw removes frame. External link is a separate navigation. |
| Google Fonts | External font stylesheets removed from public HTML; audit CSS and network for remaining dependencies. |
| Chart.js/jsDelivr | Admin dashboard CDN; vendor locally or pin and integrity-check; no unreviewed script in patient/admin contexts. |
| Gemini / configured Denta AI provider | Server requests may contain user prompts/translation; approve vendor agreement and disable real health data until verified. |
| Browser Web Speech / server TTS | Voice may be sent to platform/vendor; separate explicit notice/permission, verify storage and transfers. |
| Render / Vercel / SQL provider | Hosting, request logs, database and backups; verify location, access, retention, agreements. |
| Browser storage | dc_auth, site_lang, session identity and chat settings; enumerate runtime keys and TTLs. |

## Sources
- GDPR https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/ (if applicable).
- WCAG 2.2 https://www.w3.org/TR/WCAG22/.
- European Commission privacy guidance https://commission.europa.eu/digital-life/protecting-your-data-and-privacy_en.

- Public HTML pages no longer load Google Fonts; system font fallback is used. Verify visual regression before merge.

## Booking and review integrity
Enable Compliance__RequireBookingAcknowledgment=true and Compliance__RequireRegistrationAcknowledgment=true before real use. Public review badges now require a recorded completed appointment dated before the review; enable Compliance__RequireCompletedVisitForPublicReviews=true to also filter public reviews and aggregates. This is not proof of authenticity of review text. These settings are shown in the example configuration; existing deployed settings are unchanged. The clinical consent and guardian workflow remain unresolved.

## Marketing and retention readiness update
See [marketing and retention](compliance/MARKETING_AND_RETENTION.md). Account-level refusal and versioned preference history are implemented; opt-in is disabled by default, no email sender or signed public unsubscribe token is implemented. Super-admin aggregate overview exposes configured retention limits and dry-run counts only. No commercial clearance or medical-record deletion is implied.

## Targeted clinical claims and retention safeguards
See [medical claim register](compliance/medical-claim-register.json) and [security and retention review](compliance/CLINICAL_SECURITY_RETENTION.md). A targeted set of original claims is replaced in the five locales, Russian HTML and matching FAQ metadata. This is not clinical review. Account-linked expired chat text is temporarily preserved when a relevant privacy request is pending; network pseudonyms still follow the existing short retention window. No medical records or account deletion automation added.

## Operational monitoring
See [System health](compliance/SYSTEM_HEALTH.md) and [Admin audit and knowledge](compliance/ADMIN_AUDIT_KNOWLEDGE.md). The super-admin dashboard now provides read-only aggregate integrity diagnostics. No repair, backups, verified scheduler execution or legal clearance are implied.

## Public media inventory maintenance

The source inventory was reconciled against 270 tracked public image, model, font and media blobs; 54 newly tracked paths were added, and matching previous records were retained. All newly inventoried files are unverified pending an actual rights review, even where an attribution file is present. This does not grant commercial-use clearance.

After adding an asset to Git's index, run `npm run assets:sync` and review the register diff. `npm run assets:check` reports stale entries without writing. Replaced files do not inherit approval; missing tracked files fail the script. Existing CI still checks every public file's Git blob SHA, inventory coverage and verified metadata. Do not mark an asset verified without source, license, evidence and reviewer.
