# Performance and ML evidence

[Handbook](README.md) · [Русский](BENCHMARKS.ru.md) · [Studio reference](DENTAL_STUDIO.md)

Separate measured evidence from proposed performance targets. The [SQL Server Integration Lab](SQL_SERVER_LAB.md) now records real local HTTP latency on a disposable seeded SQL database. Throughput, memory and browser performance remain unmeasured; Render free-tier cold start is not a controlled benchmark.

## Reproducible local HTTP baseline

Start the release build with a disposable SQL database, a fixed seed dataset and disabled paid integrations. Record Git SHA, runtime, CPU/RAM, SQL version, data size and configuration. Warm the instance before measuring; retain errors and report cold-start samples separately.

The dependency-free Node.js 22 [Performance Lab runner](../scripts/benchmark-public-api.mjs) measures exactly four public read-only routes. Defaults: five warm-ups, 30 measured requests, three repeats per route. Requests are sequential; p50 is the median, p95 uses nearest rank. Successful requests include full response download; failures are counted separately.

```bash
node scripts/benchmark-public-api.mjs --fixture local-seed-v1 > baseline.json
node scripts/benchmark-public-api.mjs --help
node --test tests/js/publicApiBenchmark.test.js
```

The runner accepts only explicit HTTP loopback addresses (`127.0.0.1` or `[::1]`), refuses redirects, uses request deadlines, limits body reads to 2 MiB and never stores response bodies. It records Git checkout revision, environment, timings, status and byte counts in JSON. A failed warm-up skips the corresponding measurement group; any failed or incomplete group produces a nonzero exit code. This is not a load generator and must not be pointed at a port forwarding real production services.

The four local fixture tests verify allowlists, percentiles, sequential execution, error reporting, redirects, response bounds and timeouts. They do not measure DentalClinic itself. The application must be started against an isolated SQL fixture; record SQL version, data size and configuration separately. Do not compare results across different environments or publish actual patient data.

| Area | Metric | Current evidence |
|---|---|---|
| Public reads | p50/p95 latency, error rate | 360/360 successful measured local requests; [results](SQL_SERVER_LAB.md) |
| Concurrent booking | conflict rate, durable invariant, latency | Two overlapping requests, one 200 and one 409 on real local SQL; no load/latency claim |
| Browser | LCP, CLS, INP (field); lab trace separately | No new measurement |
| Studio | render frame time, asset bytes, fallback behavior | No new measurement |
| SQL | query duration, rows, locking and resource usage | No new measurement |

## ML research: synthetic segmentation

The [training report](DENTAL_VISION_TRAINING.md) documents a 5–10–1 MLP, 48 generated training phantoms, 12 disjoint validation seeds and 12 epochs. The following are **previously recorded** aggregate synthetic pixel scores, not new results.

| Metric | Stored validation |
|---|---:|
| IoU | 0.8559 |
| Dice | 0.9223 |
| Precision | 0.9640 |
| Recall | 0.8842 |

```bash
node scripts/train-dental-vision.mjs
node --test tests/js/dentalVisionNeural.test.js
```

Record the before/after model diff and seed split; avoid tuning against validation seeds. The [Research Lab](RESEARCH_LAB.md) implements fixed-threshold and Otsu comparisons on a disjoint paired synthetic holdout. Report precision/recall together because background pixels are abundant. These scores say nothing about clinical images, diagnosis or treatment. The imaging atlas is artwork, not training data. Booking forecasting is a separate synthetic experiment; see [browser ML recipe](cookbook/browser-ml.md).

## Publication template

For each result record revision, date, hardware, software, fixture, methodology, number of repeats, raw artifact, summary, failures and limitations. A missing result remains “not measured”; do not invent performance badges. See [test strategy](TEST_STRATEGY.md) for existing quality gates.
