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

## Automated portfolio release preflight

The [Portfolio release preflight](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/release-preflight.yml) is read-only and manually dispatched on main after the candidate is frozen. It collects exact-revision CI, CodeQL, SQL Lab, Render revision and actual Pages publication evidence, not PR or scheduled-smoke substitutes. Missing, stale, pending, skipped or failed gates block eligibility. The workflow rechecks live health and the current Render and Pages revisions before it passes and uploads a 30-day JSON evidence artifact. It does not create tags or releases. The report schema v2 binds workflow paths, run attempts and every required job to the candidate, then checks the main ref before and after fresh public observations. `workflowEligible` is not final eligibility: `eligible` is true only after successful live health, Render SHA, Pages SHA and stable main checks. When Pages is disabled, available Render evidence is still collected, but final eligibility remains false.

If the final candidate only changes documentation or workflows and SQL Lab does not automatically run, dispatch the SQL Server integration lab on main. To publish Pages, first enable its GitHub Actions source in repository settings, then dispatch the Documentation portal with publish=true. Dispatch Production Smoke on main if the expected Render revision has not been confirmed. Re-run preflight after all gates complete.

### Proposed first versioned portfolio release (not published)

Suggested tag: `v1.0.0`, subject to owner approval and confirmation that the tag does not already exist. The historic portfolio 1.0 scope freeze is not an actual GitHub release. Candidate notes should cover:

- Public catalogue, appointments, patient and administrator workflows, five locales, Studio and illustrative research lab.
- Verified dependency remediation, isolated SQL backup/recovery, authenticated browser scenarios and bounded concurrency measurements.
- Exact candidate SHA, links to the preflight run and actual public documentation and application.
- Deployment prerequisites and migration-aware rollback from the runbook; no claims of a production capacity SLA or real clinic readiness.

Only after the live preflight and owner review, create a release for the exact verified SHA through GitHub Releases. Do not tag an unrelated moving main head. Retain the report link and explain any remaining limits. The release must be described as a portfolio demonstration, with commercial and clinical approval explicitly out of scope.

## Rollback and incidents

Preserve the previous known-good application revision and configuration. Rollback of an application container is not a database rollback; use a verified backup and a migration-specific plan. Never automatically delete appointment, patient or admin-managed catalogue records. Record the incident, corrective PR and reverified gates in [release evidence](FINAL_RELEASE.md). See the [runbook](OPERATIONS_RUNBOOK.md).

Commercial use requires independent approval of [commercial release blockers](COMPLIANCE_RELEASE_GATE.md), including assets, privacy, credentials, legal/clinical reviews and operational readiness. The portfolio release is not medical certification.
