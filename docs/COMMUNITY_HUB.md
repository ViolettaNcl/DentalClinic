# Community hub

[Handbook](README.md) · [Русский](COMMUNITY_HUB.ru.md) · [Contributing](../CONTRIBUTING.md) · [Code of conduct](../CODE_OF_CONDUCT.md)

DentalClinic welcomes focused, reproducible improvements to the portfolio demonstration. A contribution does not have to change the backend: documentation, accessibility, localization, fixture quality and reproducibility all matter.

## Choose a contribution path

| Interest | Start here | Verification |
|---|---|---|
| Documentation | [Portal](DOCUMENTATION_PORTAL.md), [style policy](DOCUMENTATION_STYLE.md) | Check links, both languages, actual build |
| Frontend | [Local browser lab](LOCAL_BROWSER_REGRESSION.md), [product map](PRODUCT_MAP.md) | JS tests and local Chromium fixtures |
| Backend | [Architecture](en/ARCHITECTURE.md), [API recipes](API_RECIPES.md) | .NET tests; isolate SQL work |
| ML research | [Research Lab](RESEARCH_LAB.md) | Reproduce saved report and chart; never tune on the published holdout |
| Operations and QA | [Release Center](RELEASE_CENTER.md), [runbook](OPERATIONS_RUNBOOK.md) | Reproduce evidence with exact revision |

## First contribution

Check [open issues](https://github.com/ViolettaNcl/DentalClinic/issues) and the existing [good first issue label](https://github.com/ViolettaNcl/DentalClinic/labels/good%20first%20issue). The following are suggested scopes, not claims that matching tickets already exist:

- Improve one bilingual documentation example and verify its links against the source.
- Add a small deterministic regression fixture for an already documented frontend edge case.
- Review keyboard or Arabic RTL behavior in a local fixture; attach only synthetic screenshots.

Before starting a larger change, describe the acceptance criteria and agree on its scope in an issue. Do not duplicate open work. Use a focused branch, add verification evidence, and follow the pull request template.

## Triage and review

Use the repository's existing bug, documentation, enhancement, question and good-first-issue labels where appropriate. A bug report should include a revision, expected/actual behavior, locale and a safe reproduction. A maintainer can ask for more evidence, mark a duplicate or decline an incompatible proposal. No response SLA or delivery commitment is implied.

Never publish a real patient's data, private records, cookies, tokens, credentials or sensitive traces. Vulnerability reporting belongs in the [private security process](../SECURITY.md), not a public issue. See [commercial release gate](COMPLIANCE_RELEASE_GATE.md) for restrictions that apply before operating a real clinic.
