# Local browser regression laboratory

[Handbook](README.md) · [Русский](LOCAL_BROWSER_REGRESSION.ru.md) · [Test strategy](TEST_STRATEGY.md)

The local suite exercises the actual checked-out public HTML, CSS and JavaScript through Chromium. It does not start ASP.NET Core, connect to SQL Server, or send requests to Render. The static server binds to loopback, serves only regular files within wwwroot, has no directory listing and rejects writes. Playwright blocks external requests and substitutes synthetic API responses. No user credentials, real records or paid APIs are required.

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm run test:browser:local
```

[Config](../playwright.local.config.js) · [Fixture server](../scripts/serve-browser-fixtures.mjs) · [Browser workflow](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/local-browser.yml).

## Acceptance matrix

| Area | Scope |
|---|---|
| Reviews | Actual homepage renderer, quoted and HTML-like text, mocked translation and return to original, no injected markup |
| Prices | All eight service-detail pages; exact, range, missing, starting-from fixtures; full amounts with locale-specific formatting |
| Geometry | 320/390/768/1024/1440px, five languages including Arabic RTL; card containment, no clipped amounts, aligned price regions and CTA bottoms per row |
| Fixture isolation | Read-only static server, no source-tree or API exposure, external requests blocked |

The pricing matrix uses six viewport/locale combinations (48 page visits) rather than every possible combination. Browser retries are disabled. The test checks measured DOM geometry, not only CSS source strings. A passing run establishes frontend behavior under these fixtures, not database integrity or production revision identity. Real SQL migration and authenticated end-to-end acceptance remain separate.

## Verified run

[Local browser regression #49158223012](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49158223012), source head `c957848`, passed **8/8** tests without retries: one review round-trip, six pricing-matrix scenarios (48 page visits) and one isolation test. The browser suite took 24.8 seconds in that run; this is test-run duration, not a performance benchmark. No live clinic was contacted.
