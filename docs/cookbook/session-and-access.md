# Cookie sessions and resource ownership

[Cookbook](README.md) · [Русский](session-and-access.ru.md)

## Problem
Hiding admin buttons does not protect an API, and storing access tokens in JavaScript exposes them to script compromise.

## Implementation
The application issues signed HS256 JWTs with identity, role, token version, expiry and unique jti. The cookie is HttpOnly; the authentication pipeline verifies claims and token version. Resource owners must be checked on the server, not trusted from a DTO. Origin checks protect unsafe cookie-authenticated requests. Database unavailability is not treated as an invalid password or unconditional logout.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Auth/API
    participant D as SQL Server
    B->>A: Credentials or session cookie
    A->>D: Account / token version
    D-->>A: Identity state
    A-->>B: Cookie or authorized response
    Note over A,D: Role, ownership and revocation gates
```
## Verification
Use synthetic accounts of different roles, attempt cross-owner access, revoke sessions and simulate a database outage. Confirm cookies are not read by browser scripts. See the security guide for MFA, recovery and multi-instance revocation limitations.

## Reuse
Keep authentication, authorization and resource ownership distinct. Never copy production secrets into a sample.

## Source and tests

- [JwtTokenService.cs](../../Services/JwtTokenService.cs)
- [TokenVersionCache.cs](../../Services/TokenVersionCache.cs)
- [AuthController.cs](../../Controllers/AuthController.cs)
- [Program.cs](../../Program.cs)

- [AuthControllerTests.cs](../../DentalClinic.Tests/Integration/AuthControllerTests.cs)
- [DatabaseFailureSemanticsTests.cs](../../DentalClinic.Tests/Unit/DatabaseFailureSemanticsTests.cs)

[Test strategy](../TEST_STRATEGY.md)
