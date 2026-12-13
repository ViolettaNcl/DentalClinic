# SQL-first assistant with validated output

[Cookbook](README.md) · [Русский](sql-first-ai.ru.md)

## Problem
A language model may invent prices, hours or booking availability, and raw token streaming may expose an unvalidated answer.

## Implementation
DentaAssistantService.AnswerAsync first calls the clinic router; a direct authoritative answer returns without invoking Gemini. If no direct answer exists, DentaAiService handles generation. The SSE route exposes a structured validated answer, not an unrestricted token-by-token stream. Local link policy constrains navigation; quota and payload gates apply before paid provider use.

```mermaid
flowchart LR
    Q[Question] --> R[Clinic router]
    R -->|Known clinic facts| A[Structured answer]
    R -->|No direct answer| G[Optional Gemini]
    G --> V[Validate response]
    V --> A
    A --> UI[Browser]
```
## Verification
Exercise known clinic facts, unavailable provider, malformed responses, unsupported languages and unsafe links. Use the deterministic tests without paid API credentials. Real clinical diagnosis and medical advice are outside this recipe.

## Trade-off
Validation delays the first useful answer but preserves structure. No claim is made of general model accuracy or clinical safety certification.

## Source and tests

- [DentaAssistantService.cs](../../Services/DentaAssistantService.cs)
- [DentaClinicRouter.cs](../../Services/DentaClinicRouter.cs)
- [DentaAiService.cs](../../Services/DentaAiService.cs)
- [DentaLinkPolicy.cs](../../Services/DentaLinkPolicy.cs)
- [ChatController.cs](../../Controllers/ChatController.cs)

- [DentaStructuredSseContractTests.cs](../../DentalClinic.Tests/Unit/DentaStructuredSseContractTests.cs)
- [DentaRegressionMatrixTests.cs](../../DentalClinic.Tests/Unit/DentaRegressionMatrixTests.cs)

[Test strategy](../TEST_STRATEGY.md)
