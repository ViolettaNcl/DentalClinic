# Release Center

[Handbook](README.md) · [Русский](RELEASE_CENTER.ru.md) · [Change history](../CHANGELOG.md) · [Acceptance evidence](FINAL_RELEASE.md)

## Release types and evidence

A merged commit is not automatically a tagged release, a deployed revision, or authorization to accept real patients. DentalClinic uses a continuous main branch and a documented historical portfolio 1.0 scope. A future tag or public release announcement must name a reviewed revision and the evidence it actually passed.

```mermaid
flowchart LR
    A[Focused pull request] --> B[Build and regression gates]
    B --> C[Reviewed main commit]
    C --> D[Verify deployed revision]
    C --> E[Documentation artifact]
    D --> F[Portfolio acceptance]
    E --> F
    F --> G[Optional release tag]
    F --> H[Separate commercial gate]
```

| Gate | Required evidence | What it does not prove |
|---|---|---|
| Application CI | Release build, container, migrations discoverable, .NET and JS tests | Applying migrations to a real SQL Server |
| Source security | CodeQL result, reviewed secrets and dependencies | Complete security audit |
| Local browser | [Chromium fixture suite](LOCAL_BROWSER_REGRESSION.md); [authenticated SQL-backed browser lab](AUTHENTICATED_BROWSER_LAB.md) | Production deployment or full browser matrix |
| Research | [Frozen holdout report](RESEARCH_LAB.md), exact reproducibility | Clinical validity |
| Documentation | Strict MkDocs build, search, Mermaid, mobile, site artifact | GitHub Pages deployment |
| Deployment | Intended deployed revision and public smoke | Full browser acceptance or real patient readiness |
| SQL and operations | [SQL Lab](SQL_SERVER_LAB.md), [Recovery Lab](RECOVERY_LAB.md): isolated migrations, concurrency, lock recovery and synthetic snapshot restore | Production schema, actual backup policy, RPO/RTO, legal and clinical approval |

## Candidate checklist

1. Freeze a candidate SHA, confirm the worktree and dependency locks, and record its CI links. Keep changes scoped; do not promote a failing revision.
2. Run isolated SQL and authenticated acceptance, then verify the exact deployed revision separately. Never test destructive operations or artificial load on the public demo.
3. Review the current screenshots, changelog, EN/RU docs and known limitations. Include actual measured evidence, not a coverage claim inferred from passed tests.
4. Only after owner review, create an appropriately named Git tag/release if wanted. Include upgrade prerequisites, rollback limitations and known issues. Do not advertise a live release before deployment is verified.
5. The public documentation site is published separately through the [portal workflow](DOCUMENTATION_PORTAL.md). A successful build artifact is not a Pages publication.

## Rollback and incidents

Preserve the previous known-good application revision and configuration. Rollback of an application container is not a database rollback; use a verified backup and a migration-specific plan. Never automatically delete appointment, patient or admin-managed catalogue records. Record the incident, corrective PR and reverified gates in [release evidence](FINAL_RELEASE.md). See the [runbook](OPERATIONS_RUNBOOK.md).

Commercial use requires independent approval of [commercial release blockers](COMPLIANCE_RELEASE_GATE.md), including assets, privacy, credentials, legal/clinical reviews and operational readiness. The portfolio release is not medical certification.
