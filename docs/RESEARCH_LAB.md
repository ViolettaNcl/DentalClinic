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

The initial experiment output is produced by CI. Numerical results are recorded only after the actual run.
