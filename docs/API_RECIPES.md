# API recipes — local verification

[Handbook](README.md) · [Русский](API_RECIPES.ru.md) · [Full API reference](en/API.md)

These examples target a disposable local instance, not the live demonstration. In Bash, use curl with a local cookie jar; on Windows use curl.exe and adapt shell syntax. No token is returned to JavaScript by the login API.

## 1. Read-only catalogue

```bash
BASE=http://localhost:5192
curl -fsS "$BASE/health"
curl -fsS "$BASE/api/clinic/profile"
curl -fsS -D - "$BASE/api/doctor"
curl -fsS -D - "$BASE/api/service"
```

Check HTTP 200 on a healthy instance, JSON public projections and any truncation header. Missing clinic configuration is not fabricated. A 503 calls for dependency investigation rather than repeated aggressive retries.

## 2. Patient cookie session

Create a synthetic account locally using the UI or the [Postman collection](DentalClinic.postman_collection.json). Use Bash to read the test password without writing it into command history. The following example uses jq to safely encode the JSON.

```bash
umask 077
JAR=$(mktemp)
trap 'rm -f "$JAR"' EXIT
read -r -p "Local test email: " EMAIL
read -r -s -p "Local test password: " PASSWORD; printf '\n'
jq -n --arg email "$EMAIL" --arg password "$PASSWORD" \
  '{email:$email,password:$password}' |
  curl -fsS -c "$JAR" -H "Origin: $BASE" \
    -H 'Content-Type: application/json' --data-binary @- "$BASE/api/auth/login"
unset PASSWORD
curl -fsS -b "$JAR" "$BASE/api/auth/session"
curl -fsS -b "$JAR" "$BASE/api/notification/unread-count"
curl -fsS -b "$JAR" -c "$JAR" -H "Origin: $BASE" \
  -X POST "$BASE/api/auth/logout"
curl -sS -o /dev/null -w '%{http_code}\n' -b "$JAR" "$BASE/api/auth/session"
```

Expected final response is 401 after logout. Keep the cookie jar private and remove it after the session. Use separately provisioned administrator credentials and a separate jar for Admin endpoints.

## 3. Access and conflict scenarios

| Local action | Expected contract |
|---|---|
| Read /api/appointmentrequest/admin/all without session | 401 |
| Read it with a Patient session | 403 |
| Read another patient's appointment list | Ownership denied |
| Submit two otherwise valid conflicting requests for one doctor/slot | One successful mutation, conflict for the other; verify durable SQL state |
| Export an excessive date range as local admin | 400; 422 if the row limit is exceeded |
| Exceed a configured production quota in an isolated production-like test | 429; honor Retry-After when supplied |

Use the Postman request bodies for appointment scenarios, replace IDs/dates with actual local fixtures, and confirm the configured clinic time zone. Do not retry a write blindly after network failure: inspect durable state first. InMemory tests do not establish SQL concurrency guarantees.

## 4. Troubleshooting

| Signal | Next step |
|---|---|
| 401 | Check session expiry, cookie jar, host and role login |
| 403 | Check authorization and same-origin policy |
| 409 | Reload relevant resource/availability; do not overwrite |
| 429 | Respect Retry-After; stop the test if limits are unexpected |
| 503 | Inspect database connectivity, health and sanitized logs |

See [test strategy](TEST_STRATEGY.md) and [operations runbook](OPERATIONS_RUNBOOK.md). Commands have not been executed against a running application for this docs change.
