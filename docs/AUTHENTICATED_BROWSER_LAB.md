# Authenticated browser lab

[Handbook](README.md) · [Русский](AUTHENTICATED_BROWSER_LAB.ru.md) · [SQL Lab](SQL_SERVER_LAB.md) · [Static browser lab](LOCAL_BROWSER_REGRESSION.md)

The static browser suite validates the real frontend with synthetic API responses. This second suite runs Chromium against the actual ASP.NET Core Release application and the disposable SQL Server database. It does not mock the API or exercise Render.

## Architecture and isolation

```mermaid
flowchart LR
    A[Patient Chromium context] --> C[Loopback ASP.NET Core]
    B[Admin Chromium context] --> C
    D[Mobile Arabic context] --> C
    C --> E[Disposable SQL Server]
    C --> F[HttpOnly session and policy checks]
    E --> G[Persistent synthetic state]
```

The [Playwright config](../playwright.sql.config.js) requires lab-only environment variables and a fixed loopback origin. The [suite](../tests/sql-browser/authenticated.spec.js) blocks external HTTP and WebSocket traffic, disables service workers, and uses separate browser contexts with their own real cookies. No production credentials, real patient data, paid APIs or external maps are used. Synthetic identities and passwords are generated for the run; no screenshots, video or traces are captured. A dedicated evidence reporter stores only authored scenario names, outcomes and timings; request bodies, cookies, assertion values and attachments are excluded from that JSON.

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm run test:browser:sql
```

Run only within the provisioned [SQL workflow](../.github/workflows/sql-lab.yml). Starting the app with an ordinary configured database is not an acceptable substitute.

## Coverage design

| Journey | Browser and durable-state checks |
|---|---|
| Patient | Register using the form and acknowledgments, reload with cookie-only session, save profile, submit date-only booking, reschedule |
| Admin | Sign in through the public login modal, edit doctor/time, confirm request, view schedule and profile |
| Cross-role | Patient cannot perform admin operation; confirmed patient booking does not expose self-cancel/reschedule controls |
| Reviews | Patient submission with quoted/HTML-like text, admin moderation, approved but unverified review stays private |
| Notifications | Restore from cookie session, show persisted moderation notification, mark read |
| Logout | Real cookie cleared; direct cabinet route redirects |
| Mobile | Arabic RTL, 390px viewport, fresh cookie-only patient cabinet, responsive navigation |
| Keyboard | Confirmation dialog focus trap, Escape cancels, focus restored, reduced-motion cleanup, confirmed cancellation persisted |

The scenario uses authorized reads to identify persisted rows after page transitions instead of relying on the browser retaining a response body from a completed navigation. It distinguishes an actual product failure from a test-harness issue.

## Product changes

The notification bell waits for server-confirmed cookie-session metadata without blocking navigation. Separate native read and delete buttons use stable list delegation; read status changes only after the backend succeeds, and the cached list remains consistent. The public booking form resolves the cookie session before choosing its post-submit destination, loads the saved profile phone only for patients and prevents repeated submissions while a request is pending. The shared confirmation dialog provides semantic labeling, non-destructive initial focus, keyboard containment, Escape handling, focus restoration and bounded removal even when animation events are disabled.

## Evidence and limits

[PR #218 run 49166127054](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054), head `6e1821b`, passed both browser scenarios (2/2), including all eight named patient/admin/mobile steps. The same run passed 11/11 relational tests, 36 HTTP scenario requests and 360/360 measured reads. Earlier failed attempts exposed test-harness and notification interaction defects; the final run verifies the repaired native read action against persisted SQL state. See the [release evidence](FINAL_RELEASE.md) for completed workflow results. This is a local synthetic Chromium journey, not a full browser matrix, clinical acceptance, secure production HTTPS cookie audit, provider/SignalR CDN availability or proof of the current Render revision.
