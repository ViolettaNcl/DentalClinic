# Dependency security / Безопасность зависимостей

## Baseline and remediation

The [main CI run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166811269) for commit `55c9156` succeeded but reported three distinct advisories during NuGet restore:

| Package | Resolved before | Severity | Advisory | Patched minimum for .NET 10 |
|---|---|---|---|---|
| Microsoft.Bcl.Cryptography | 10.0.2 | High | [GHSA-jhxf-6qff-p2jg](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) | 10.0.16 |
| System.Security.Cryptography.Pkcs | 9.0.11 | High | [GHSA-846f-f764-76mx](https://github.com/advisories/GHSA-846f-f764-76mx) | 10.0.13 |
| System.Security.Cryptography.Pkcs | 9.0.11 | Moderate | [GHSA-2fmv-rv2c-59x7](https://github.com/advisories/GHSA-2fmv-rv2c-59x7) | 10.0.13 |

Both packages are explicitly referenced at 10.0.16 in the application, to override vulnerable transitive versions without changing the EF Core major version or authentication architecture. Remove these overrides only after upstream dependencies resolve secure versions and all checks pass.

## Continuous policy

- Directory.Build.props enables audit of direct and transitive NuGet packages across all three projects. Moderate, high and critical findings fail restore; low findings remain visible. Audit source failures (NU1900/NU1905) also fail the restore. No advisory is suppressed.
- Both Dockerfiles copy the shared policy before restoring dependencies. CI refreshes the base image and checks that the actual .NET and ASP.NET Core 10.0 runtimes in the built Vercel image are at least 10.0.16.
- Dependabot continues weekly updates; a green CodeQL run alone is not evidence that package advisories have been resolved.

## Reproduce

From the repository root with a supported patched .NET 10 SDK:

```sh
dotnet restore DentalClinic.csproj
dotnet restore DentalClinic.Tests/DentalClinic.Tests.csproj
dotnet restore DentalClinic.Tests/SqlLab/DentalClinic.SqlLab.csproj
dotnet list DentalClinic.csproj package --vulnerable --include-transitive
dotnet list DentalClinic.Tests/DentalClinic.Tests.csproj package --vulnerable --include-transitive
dotnet list DentalClinic.Tests/SqlLab/DentalClinic.SqlLab.csproj package --vulnerable --include-transitive
dotnet nuget why DentalClinic.csproj Microsoft.Bcl.Cryptography
dotnet nuget why DentalClinic.csproj System.Security.Cryptography.Pkcs
dotnet test DentalClinic.Tests/DentalClinic.Tests.csproj -c Release
docker build --pull -f Dockerfile.vercel -t dental-clinic:security .
docker run --rm --entrypoint dotnet dental-clinic:security --list-runtimes
```

Run SQL Lab and authenticated browser tests only against disposable synthetic data using the existing workflow. No load or authenticated mutation against the live service is authorized by this procedure.

## Acceptance and rollback

Accept only after restore, build, container/runtime floor, ordinary CI, SQL Lab and CodeQL are green for the change. Inspect audit output and record the actual tested commit. Render must separately rebuild with a patched runtime; a passing public smoke test does not identify the deployed revision. On regression, investigate upstream package compatibility and roll forward to a compatible patched version rather than suppress advisories. A rollback to a vulnerable version is not a security clearance.

## Русское резюме

В базовом CI зафиксированы три предупреждения NuGet. В приложении установлены минимальные версии двух пакетов 10.0.16. Общая политика проверяет транзитивные зависимости и блокирует сборку при средней или более высокой серьёзности и недоступности данных аудита. Docker-сборка включает эту политику; CI проверяет версии фактически установленных сред выполнения. Исправление считается подтверждённым только после успешных проверок нового коммита; фактический деплой Render проверяется отдельно.
