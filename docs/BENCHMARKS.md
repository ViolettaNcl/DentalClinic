# Performance and ML evidence

[Handbook](README.md) · [Русский](BENCHMARKS.ru.md) · [Studio reference](DENTAL_STUDIO.md)

Separate measured evidence from proposed performance targets. No fresh HTTP latency, throughput, memory or browser-performance measurements were obtained for this change. Render free-tier cold start is not a controlled benchmark.

## Reproducible local HTTP baseline

Start the release build with a disposable SQL database, a fixed seed dataset and disabled paid integrations. Record Git SHA, runtime, CPU/RAM, SQL version, data size and configuration. Warm the instance before measuring; retain errors and report cold-start samples separately.

The following Bash example performs 30 sequential read-only requests per route. It is intentionally not a load test and targets localhost only.

```bash
BASE=http://127.0.0.1:5192
for route in health api/clinic/profile api/doctor api/service; do
  for i in $(seq 1 5); do curl -fsS -o /dev/null "$BASE/$route" || exit 1; done
  for i in $(seq 1 30); do
    curl -sS --max-time 10 -o /dev/null \
      -w "$route,%{http_code},%{time_total}\n" "$BASE/$route" || true
  done
done > baseline.csv
```

Report successful sample count, non-2xx and transport failures, median and p95 of successful samples (nearest-rank percentile), and units. Do not compare across changing hardware or dataset. Run at least three repeats; report variability. Never publish real records or benchmark public hosting without permission.

| Area | Metric | Current evidence |
|---|---|---|
| Public reads | p50/p95 latency, error rate | Not measured |
| Concurrent booking | conflict rate, durable invariant, latency | Needs isolated real SQL run |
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

Record the before/after model diff and seed split; avoid tuning against validation seeds. Compare against a simple threshold baseline in a future experiment, and keep a separate held-out synthetic set. Report precision/recall together because background pixels are abundant. These scores say nothing about clinical images, diagnosis or treatment. The imaging atlas is artwork, not training data. Booking forecasting is a separate synthetic experiment; see [browser ML recipe](cookbook/browser-ml.md).

## Publication template

For each result record revision, date, hardware, software, fixture, methodology, number of repeats, raw artifact, summary, failures and limitations. A missing result remains “not measured”; do not invent performance badges. See [test strategy](TEST_STRATEGY.md) for existing quality gates.
