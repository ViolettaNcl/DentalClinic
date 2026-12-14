# Operations runbook

[Project README](../README.md) · [Русский](OPERATIONS_RUNBOOK.ru.md) · [Deployment](en/DEPLOYMENT.md)

Operator guidance, not a claim of 24/7 monitoring or a measured SLA. Keep credentials, medical information, request payloads and connection strings out of shared logs and screenshots.

## Triage

| Symptom | First evidence | Response |
|---|---|---|
| Site unavailable | Render deploy log, /health, database status | Distinguish cold start from container/SQL failure; identify revision |
| Session 503 | Health, SQL connectivity and timeouts | Restore dependency; do not automatically reset passwords |
| 401/403 | Role, expiry, origin and session state | Verify configuration; never bypass authorization |
| Booking 409 | Availability and current status | Refresh availability and coordinate a new slot |
| Price not listed | GET /api/service, active slot, migration | Check catalogue instead of overriding with static HTML |
| Denta/translation unavailable | Provider configuration, quotas and request status | Verify safe fallback; retain restrictions |
| WebGL unavailable | GLB/JS responses, console and GPU support | Verify fallback and local assets |

## Release procedure

1. Identify source SHA and CI evidence; do not release with unreviewed failures.
2. Verify SQL backup and test restoration; review migration effects. The [Recovery Lab](RECOVERY_LAB.md) provides a disposable checksum/restore drill, not a production backup schedule.
3. Deploy through configured Render or separately authorized Vercel/Docker process.
4. Check /health, public routes, live prices, synthetic roles, localization and Studio.
5. Record sanitized evidence; refresh Showcase only from actual browser captures.

## Incident and rollback

Stop subsequent releases. Identify affected component, time window and last known good revision. If schema-compatible, redeploy the known good image. If data/schema is affected, follow an approved restore plan, never blindly execute Down. Verify recovery, document cause and corrective actions.

## Render exit 139 / SIGSEGV

Render reported exit status 139. The supplied deploy log subsequently showed an unhandled SqlClient exception, Error Number 258 (TCP connection attempt timed out), in MigrateAsync before the HTTP port opened. This establishes the failed startup stage, not why the external SQL host was unreachable. Memory exhaustion or an independent native defect is not established.

- In Render Dashboard, inspect the Events entry and runtime logs immediately before the failure. Capture the UTC timestamp, deploy SHA, instance type, memory/CPU graphs and the last startup phase. Redact credentials, tokens and patient data.
- The application logs safe breadcrumbs `runtime`, `host-built`, `migration-start`, `migration-complete`, `seed-start`, `seed-complete`, `listening` and `stopping`. Runtime metadata includes framework, architecture, processor count and GC available-memory estimate; it does not include environment values or connection strings. A missing phase narrows the failing interval, not the cause.
- [Constrained runtime lab](../scripts/render-runtime-lab.py) boots the same production Dockerfile used by the Render blueprint against an isolated synthetic SQL Server, including normal boot, restart, transient network outage and persistent network outage,, with 512 MiB RAM, swap disabled and 0.1 CPU. It verifies startup, database health, exact SHA, public catalogue, compressed response handling, hosted service startup window and graceful shutdown. The report retains exit status, OOM flag, startup phases and available cgroup peak memory. It is an approximation, not the actual Render infrastructure or a capacity/SLA test.
- Render startup now uses a bounded SQL login probe (four attempts, 10-second per-attempt cancellation/connection timeout and 3/6/12-second backoff). The observed error 258 is classified explicitly. The probe never retries schema or seed writes. Exhaustion or other initialization failure exits with code 1 without advertising readiness.
- Check external SQL Server service status, configured TCP host/port, network reachability and firewall allowlisting of Render outbound addresses. Never disclose the connection string or allow arbitrary inbound Internet access. If the SQL host is a local machine, check its availability and a secure reachable network route. Do not migrate production data without an approved plan.
- Do not disable migrations, bypass certificate validation in production, lower dependency security or enable public crash dumps based on this alert. A diagnostic dump can contain credentials and medical data; any collection must be privately authorized, access-controlled and proportionate.
- If the service remains unavailable, identify the most recent known-good deploy and its schema compatibility before any operator-initiated rollback. Do not revert database migrations blindly. Do not mark the incident resolved until the exact deployed revision passes smoke and the platform event/log evidence has been reviewed.

References: [Render troubleshooting and exit codes](https://render.com/docs/troubleshooting-deploys), [compute limits](https://render.com/docs/compute-plans), [.NET container diagnostics](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/diagnostics-in-containers).

## Monitoring and maintenance

Public /health reports app/database health. Super-admin /api/system-health returns aggregate integrity signals but does not prove scheduler execution or backups. It performs no automatic repair. Render uses hosted services according to configuration; Vercel uses protected maintenance endpoints. These GET endpoints mutate state, so do not invoke them as a harmless smoke probe. Keep CRON_SECRET private.

## Unestablished guarantees

RPO/RTO, SLA, capacity, backup retention and external alerting require operator decisions and measured verification. See [security](en/SECURITY.md), [release evidence](FINAL_RELEASE.md), and [commercial gate](COMPLIANCE_RELEASE_GATE.md).
