# Deployment revision / Версия развёртывания

The public availability smoke and revision verification are deliberately distinct. Healthy database connectivity, HTML shells and security headers do not identify the deployed source.

## Revision evidence

The Docker build accepts the non-secret `SOURCE_REVISION` argument from CI or Render's documented `RENDER_GIT_COMMIT` argument and records a full 40-character Git SHA in the publish directory. At startup, the app reconciles this value with Render's runtime variable. Missing evidence is allowed for development; malformed or conflicting non-empty evidence fails closed. No configuration values other than the validated public commit identifier are exposed.

`GET /health/revision` returns HTTP 200 and a single JSON field `revision` when known, or HTTP 503 with `{"revision":null}` when unknown. It always sets Cache-Control: no-store. This route does not query the database or accept user data; the existing /health endpoint remains the availability gate. A runtime-only value is provider-reported evidence, not cryptographic attestation. The build file is preferred when present; both must agree when supplied.

## Continuous verification

On main pushes and manual main runs, the [Production Smoke workflow](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/production-smoke.yml) checks health, page shells, public API and HTTPS before a separate revision job. It compares two consecutive uncached responses with the exact workflow SHA. It retries at most 20 times, 15 seconds apart, with a 10-second HTTP timeout. An old SHA, absent route or invalid response cannot pass. The six-hour scheduled check remains availability-only to avoid unnecessary polling. A newer deployment may supersede an older candidate, in which case rerun for the current main SHA rather than treating the older SHA as deployed.

## Operator verification

```sh
curl -fsS https://dental-clinic-vjux.onrender.com/health
curl -fsS -H 'Cache-Control: no-cache' https://dental-clinic-vjux.onrender.com/health/revision
GITHUB_SHA="$(git rev-parse HEAD)" node scripts/check-deployment-revision.mjs
```

If the revision remains stale, inspect the Render dashboard's deploy events, selected branch, autodeploy and build logs. Do not copy deployment secrets into GitHub logs. If a redeploy is required, use Render's dashboard; do not make an application or database rollback automatically. Free-tier cold starts and build time can delay verification; a timeout is not evidence that the site is down. Record the exact SHA and workflow result in [release evidence](FINAL_RELEASE.md).

References: [Render default environment variables](https://render.com/docs/environment-variables), [Docker on Render](https://render.com/docs/docker).

## Русское резюме

Проверка доступности и проверка версии — разные критерии. Новый публичный маршрут возвращает только валидный SHA и запрещает кэширование. CI сверяет два последовательных ответа с ожидаемым коммитом main; старый SHA, недоступность маршрута или конфликт данных не считаются успехом. Фактическое подтверждение Render возможно только после выполнения нового workflow и проверки ответа. Для GitHub Pages используется отдельная ручная публикация документации.
