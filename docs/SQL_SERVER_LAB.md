# SQL Server Integration Lab

[Handbook](README.md) · [Русский](SQL_SERVER_LAB.ru.md) · [Performance Lab](BENCHMARKS.md) · [Release Center](RELEASE_CENTER.md)

## Why this lab exists

EF InMemory cannot establish that SQL Server executes migration batches, enforces filtered indexes or serializes competing transactions. The SQL Lab is a separate .NET 10 xUnit project and real HTTP fixture. It uses Microsoft SQL Server 2022 Developer in an ephemeral GitHub-hosted Docker container, for development/test only.

```mermaid
flowchart LR
    A[GitHub Actions] --> B[Disposable SQL Server]
    B --> C[Random test databases]
    B --> D[Separate seeded HTTP database]
    C --> E[xUnit relational tests]
    D --> F[Local ASP.NET Core]
    F --> G[Patient and admin HTTP scenarios]
    F --> H[Sequential performance measurements]
    E --> I[TRX and JSON evidence]
    G --> I
    H --> I
```

## Isolation and execution

Run [SQL Server integration lab](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/sql-lab.yml) from Actions, including manual workflow dispatch when enabled. The [workflow](../.github/workflows/sql-lab.yml) generates ephemeral passwords and a random marker, starts a pinned image on loopback port 15433 and records its digest/version. The [test connection](../DentalClinic.Tests/SqlLab/SqlLabDatabase.cs) never reads the application's connection string; it requires a marker in master, uses random database names and does not issue DROP DATABASE. A deliberate historical-schema test drops a column only inside its own marker-validated disposable database. The container is removed at the end of the run. The HTTP app uses a different disposable database on the same container, starts on loopback port 5192, disables background jobs and does not call paid providers.

```bash
dotnet test DentalClinic.Tests/SqlLab/DentalClinic.SqlLab.csproj --configuration Release
```

The command intentionally fails without the isolated container and its generated environment variables. Do not supply an existing clinic database or port-forward one. Follow the workflow rather than repurposing it for production.

## Registry transport resilience

On December 14, [run 49358327609](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49358327609) failed while fetching the pinned SQL Server image: the registry connection reset before the database started. No SQL test executed in that run. The separate [pull script](../scripts/pull-sql-lab-image.sh) retries at most three times with a 240-second per-pull timeout and 10/20-second backoff, always using the same digest. It verifies the returned RepoDigests entry and fails immediately on mismatch or inspection failure. Startup uses `--pull=never`. The `sql-lab-pull.json` artifact records attempt count, expected digest and outcome, even when no SQL test result exists. No registry fallback, mutable tags, or failed-test suppression is allowed.

The retry logic has isolated fake-command regression tests (`node --test tests/js/sqlImagePull.test.js` on Linux). This verifies control flow, not registry availability. Actual SQL acceptance must still pass on the real disposable image.

A final [artifact validator](../scripts/validate-sql-lab-artifacts.py) now checks the full expected SHA, pinned image and version, raw and summarized sequential data, all 12 concurrent route/level stages, warmups, the HTTP status histogram, authenticated browser steps and TRX counters. A missing file, stale SHA, duplicate stage, failed read or skipped SQL test blocks the SQL job. The generated `sql-lab-acceptance.json` records only validated aggregate counts, never request bodies or credentials. Ten Python fixture tests cover acceptance and rejection. The 360/480/36/2 counts are deliberately bound to the current seeded fixture; changes to its scope must update the contract and tests together.

## Actual relational coverage

| Test group | Verified behavior |
|---|---|
| Fresh database | All discovered migrations apply; mapped entity columns are readable; repeated/concurrent seeding in separate contexts preserves counts |
| Fillings upgrade | Existing active/inactive admin-managed slot and price remain unchanged; absent slot 3 is filled; repeat migration is safe |
| Legacy identity | Cross-role collision stops migration without deleting either account |
| SQL constraints | Filtered active catalogue uniqueness, invalid price range, notification idempotency, foreign keys and cascade deletion |
| Legacy timestamp | Current baseline already has Admin.CreatedAt; simulated older schema missing it gets an additive UTC migration-time baseline; existing timestamps are not overwritten |
| Scheduling lock | Competing lock times out with a classified temporary database error; failed transaction is disposed; retry after release succeeds |
| HTTP fixture | One synthetic regular admin and separate test patient accounts, no production identity or super-admin granted |

The new scheduling lock is transaction-owned and database-wide for explicit scheduling writers. It is acquired before the relevant range read, including patient cancellation. This prevents read-to-write conversion deadlocks between cooperating scheduling writers and makes incompatible confirmation/cancellation transitions observe committed status. The lock is deliberately coarse: it can reduce throughput; its bounded wait and transient error handling must be monitored. This is not a proof about external SQL writers, background maintenance races or cross-process throughput.

## Real HTTP acceptance

The [HTTP script](../scripts/sql-lab-http.mjs) uses actual controller routing, authentication middleware, SQL persistence and cookies, not a mocked API. It checks guest/role denial, registration acknowledgment, duplicate registration, separate patient/admin sessions, HttpOnly/SameSite cookie flags, conflicting simultaneous bookings, ownership, reschedule, confirmation/cancellation race, moderation replay, notification ownership and an unverified approved review remaining hidden. It tests login/logout and session reload. Responses/cookies/credentials are not recorded; only method, redacted route, scenario and status. Expected 400/401/403/404/409 responses are successful negative checks, not outages.

## Verified baseline — 2026-12-13

[Workflow run #49162607011](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49162607011) passed **10/10 SQL tests**, 36 HTTP scenario requests, and 360 measured public API reads with 60 warmups. The checked-out PR merge revision was `453b066479bcfe406415bf6747230fceb99494e6` (PR head `7c935e3`). The earlier first run had three faulty test setup assumptions; corrected fixtures were rerun, not silently counted as passing. SQL Server version 16.0.4225.2; Linux x64; Node v22.23.5; 4 logical CPUs and 15982 MiB RAM. Release build with a tiny seeded catalogue, sequential loopback HTTP, no production traffic.

| Route | Successes | P50 ms | P95 ms | Max ms |
|---|---:|---:|---:|---:|
| `/health` | 90/90 | 1.963 | 2.845 | 15.048 |
| `/api/clinic/profile` | 90/90 | 0.828 | 1.037 | 2.630 |
| `/api/doctor` | 90/90 | 2.423 | 2.806 | 4.728 |
| `/api/service` | 90/90 | 2.407 | 2.673 | 7.078 |

P50/P95 pool the 90 measured samples per route (three series of 30); exclude 15 warmup requests per route. [Machine-readable historical summary](research/sql-lab-baseline-2026-12-13.json) is copied from that actual run. The [summary validator](../scripts/summarize-sql-lab-evidence.mjs) checks raw group completeness, status and recomputed per-series summaries before pooling; each new run uploads its own JSON/TRX artifact. Historical timings are not deterministically reproducible and are not compared as a hard CI threshold.

## Boundaries

These checks establish local behavior on a synthetic fixture, not full production schema compatibility, Render deployment identity, throughput under load, browser-driven authenticated journeys, backup/restore or clinical/commercial approval. Do not apply a legacy migration blindly: use a verified backup and reviewed upgrade plan. The added timestamp for a missing legacy column represents migration time, not the actual date an account was created. No production database was accessed.
