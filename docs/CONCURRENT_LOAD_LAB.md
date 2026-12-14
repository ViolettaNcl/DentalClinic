# Concurrent API load lab / Лаборатория параллельной нагрузки

The previous sequential baseline on main `55c9156` measured 360 successful GET requests on a disposable SQL Server fixture ([run](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49166811316)). It did not establish parallel capacity.

The new runner reuses the audited loopback-only transport and four existing public read routes. It performs one warmup per route, then 40 requests per route at each of three fixed concurrency levels: 1, 4, 8 (480 measured requests by default). At most eight requests are in flight, one route at a time; the sample count is bounded at 100 per route and stage, timeout at 5 seconds, and escalation stops after a failed warmup or any failed measured stage. No credentials, writes, AI requests, external hosts, redirects or production traffic are allowed.

## Run and evidence

Start the existing disposable SQL lab fixture, then:

```sh
node --test tests/js/concurrentBenchmark.test.js
node scripts/benchmark-concurrent-api.mjs --fixture sql-server-2022-seeded-v1 > sql-lab-concurrent.json
```

The SQL Lab workflow runs the benchmark after existing acceptance checks while the local application is running. It retains the JSON artifact even if a measured stage fails. The report includes checkout revision, timestamps, stage, route, actual client-side in-flight peak, elapsed time, success throughput, errors and latency p50/p95. No raw response bodies are retained.

The success gate checks all measured requests completed successfully, not an arbitrary latency target. Compare results only for the same fixture, environment and sample count. This is a bounded closed-loop concurrency smoke test, not a sustained stress, saturation, soak or production capacity claim. The SQL lab runs in Development mode; production rate limits and public network latency are not measured. Further stress or soak testing requires a separate authorized isolated environment and explicit resource budgets.

## Русское резюме

Проверяются 4 публичных маршрута на уровнях параллельности 1, 4 и 8. По умолчанию выполняются 480 измеряемых GET-запросов и 4 прогревочных. Отчёт содержит ошибки, p50/p95, пропускную способность и фактическую параллельность на стороне клиента. Тест ограничен локальным стендом; результаты нельзя выдавать за SLA Render или полную оценку максимальной пропускной способности.
