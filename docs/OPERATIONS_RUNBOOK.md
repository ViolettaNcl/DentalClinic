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

## Monitoring and maintenance

Public /health reports app/database health. Super-admin /api/system-health returns aggregate integrity signals but does not prove scheduler execution or backups. It performs no automatic repair. Render uses hosted services according to configuration; Vercel uses protected maintenance endpoints. These GET endpoints mutate state, so do not invoke them as a harmless smoke probe. Keep CRON_SECRET private.

## Unestablished guarantees

RPO/RTO, SLA, capacity, backup retention and external alerting require operator decisions and measured verification. See [security](en/SECURITY.md), [release evidence](FINAL_RELEASE.md), and [commercial gate](COMPLIANCE_RELEASE_GATE.md).
