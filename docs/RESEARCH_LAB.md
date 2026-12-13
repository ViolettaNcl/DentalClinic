# Research Lab — synthetic segmentation comparison

[Handbook](README.md) · [Русский](RESEARCH_LAB.ru.md) · [Training report](DENTAL_VISION_TRAINING.md) · [Performance Lab](BENCHMARKS.md)

## Research question

Does the saved 5–10–1 neural network outperform simple intensity-based segmentation on the same generated phantoms, and how does its behavior change as artificial noise increases? This experiment evaluates a frozen model rather than retraining or tuning it against the holdout.

| Method | Calibration | Inference |
|---|---|---|
| Saved MLP | Original 48 training seeds; original weights | Fixed confidence 0.5 |
| Global threshold | Existing 12 validation seeds; maximize pooled foreground IoU | Fixed threshold across holdout |
| Otsu | None; no labels | Per-image intensity histogram |

The global threshold considers integer thresholds 0–256, with the lower threshold breaking ties. Otsu maximizes between-class variance and returns an empty foreground on constant images. These are deliberately simple baselines, not clinical competitors.

## Experimental protocol

- Original train seeds 1000–1047; existing validation seeds 9000–9011.
- New holdout seeds 12000–12011; no overlap with either earlier split.
- Four noise amplitudes 0, 20, 40 and 60, paired on the same 12 seeds. This creates 48 conditions of 160×96 pixels, not 48 independent subjects.
- Every method sees the same generated pixels and is compared with the same procedural mask. No holdout-based selection, no patient records, no imaging atlas artwork.
- Record TP, FP, FN, TN, micro and macro IoU, Dice, precision, recall and specificity; undefined ratios are null, not zero. Micro pools pixels; macro averages defined condition scores. Noise groups are reported separately.

```bash
node scripts/evaluate-dental-vision.mjs --output vision-research.json
node --test tests/js/visionResearch.test.js
```

The [runner](../scripts/evaluate-dental-vision.mjs) records the exact seed split, calibration threshold, per-condition confusion matrices, grouped metrics and SHA-256 of serialized saved weights. Its output is deterministic and does not change model weights or application behavior. The [evaluation library](../scripts/lib/vision-research.mjs) and [tests](../tests/js/visionResearch.test.js) are dependency-free.

## Interpreting evidence

An intensity threshold can outperform a neural model on a simple generator. Report that result rather than hiding it. Noise sensitivity is a property of these artificial fixtures; repeated seed conditions are correlated and should not be used for patient-level confidence intervals. The generator is intentionally simplified and its training/test distributions are related. No claims about real scans, treatment or diagnosis are supported. Any later model selection requires a new untouched holdout.

## Measured result — December 13, 2026

[Research evidence run #49157733289](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49157733289) on source commit `001d684` completed all nine vision tests and the experiment. The calibrated global threshold is **108**. The report contains 48 paired conditions, 737,280 pixels per method, and the exact saved-weight fingerprint.

![Micro IoU under synthetic noise](research/vision-noise.svg)

| Pooled pixel metric | MLP | Global threshold | Otsu |
|---|---:|---:|---:|
| Iou | 86.00% | 75.90% | 63.85% |
| Dice | 92.48% | 86.30% | 77.94% |
| Precision | 96.03% | 85.23% | 64.24% |
| Recall | 89.17% | 87.40% | 99.06% |
| Specificity | 99.12% | 96.39% | 86.84% |

| Noise amplitude | MLP IoU | Global threshold IoU | Otsu IoU |
|---|---:|---:|---:|
| 0 | 90.05% | 95.31% | 99.36% |
| 20 | 88.92% | 88.27% | 82.52% |
| 40 | 85.60% | 72.41% | 56.85% |
| 60 | 79.92% | 55.43% | 43.27% |

Otsu leads on the noiseless generator, while the MLP leads the pooled comparison and at noise amplitudes 20–60. Otsu's high recall comes with substantially lower precision. The noise-60 MLP IoU is about 25 percentage points above the calibrated threshold. These are descriptive comparisons on a paired synthetic generator, not evidence that neural segmentation is universally better.

[Raw machine-readable report](research/vision-holdout.json) · [Chart generator](../scripts/render-vision-research-chart.mjs).

```bash
node scripts/evaluate-dental-vision.mjs --check docs/research/vision-holdout.json
node scripts/render-vision-research-chart.mjs --check docs/research/vision-holdout.json docs/research/vision-noise.svg
```

The report and SVG are reproduced by the Research evidence workflow. A future model change intentionally requires reviewing and regenerating the evidence; do not silently overwrite it to make CI green.
