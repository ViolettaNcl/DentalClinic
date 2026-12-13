# Backup & Recovery Lab

[Handbook](README.md) · [Русский](RECOVERY_LAB.ru.md) · [SQL Server Integration Lab](SQL_SERVER_LAB.md) · [Operations runbook](OPERATIONS_RUNBOOK.md)

## Objective

A successful backup command alone does not establish recoverability. The separate [SQL recovery test](../DentalClinic.Tests/SqlLab/SqlRecoveryTests.cs) exercises a real SQL Server 2022 backup, checksum verification, restoration and post-restore assertions on synthetic data. It shares the disposable SQL Lab container, not the application database.

```mermaid
flowchart LR
    A[Synthetic source database] --> B[Copy-only checksum backup]
    B --> C[RESTORE VERIFYONLY]
    C --> D[Restore under a new name]
    A --> E[Post-backup writes]
    D --> F[Verify snapshot and constraints]
    E --> G[Verify source unchanged by restore]
    F --> H[DBCC CHECKDB]
    G --> H
```

## Verified recovery protocol

| Phase | Assertion |
|---|---|
| Provision | Marker-validated loopback SQL instance and random source/target names |
| Prepare | Current migrations, synthetic patient, doctor, booking, price and notification |
| Backup | Full COPY_ONLY backup with CHECKSUM |
| Verify | RESTORE VERIFYONLY WITH CHECKSUM |
| Divergence | Modify source appointment and price, insert another synthetic patient after backup |
| Restore | New database and file names via MOVE, RECOVERY and CHECKSUM; no WITH REPLACE |
| Acceptance | Restored data and migration history match snapshot; later writes remain only in source |
| Integrity | Filtered notification uniqueness still enforced; DBCC CHECKDB succeeds |

The source, restored database and backup file are created inside the disposable container. The database helper never reads application credentials, and the workflow destroys the container afterward. No backup file, patient rows or SQL password is published as an artifact. TRX provides pass/fail evidence.

## Executed evidence

The SQL step in [run 49164317448](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49164317448), head `e44a518`, passed **11/11** relational tests including backup/restore. That workflow subsequently failed its browser step; it is not an all-green workflow. The later [complete run 49166127054](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166127054) on head `6e1821b` passed 11/11 SQL tests, 36 HTTP scenarios, 360 measured reads and 2/2 authenticated browser scenarios.

## Operator boundary

This is a test of a tiny synthetic snapshot, not an actual backup schedule or recovery guarantee. It does not demonstrate point-in-time recovery, encrypted offsite storage, retention policy, restore under load, failure of a remote provider or the RPO/RTO of a real clinic. Never run the test against an existing database or use it to overwrite production. Production restoration must use an authorized, provider-specific plan, verified backups and an independently reviewed recovery target; validate application compatibility and data integrity before any traffic switch.

RPO is the maximum acceptable data loss interval; RTO is the maximum acceptable recovery time. Both remain operator-defined and unmeasured for production. See the [release center](RELEASE_CENTER.md).
