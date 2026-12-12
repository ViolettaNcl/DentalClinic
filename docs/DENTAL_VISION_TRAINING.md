# Dental Vision — supervised phantom segmentation

A small 5–10–1 MLP trained using stochastic gradient descent and weighted binary cross-entropy on generated tooth-like grayscale phantoms. The training algorithm was actually executed in a JavaScript runtime. No clinical images, patient files, paid APIs or pretrained claims. The saved model can be regenerated with `node scripts/train-dental-vision.mjs`. Metrics below are aggregate pixel metrics on disjoint synthetic validation seeds, not clinical performance.

```json
{
  "architecture": "5 → 10 tanh → 1 sigmoid",
  "epochs": 12,
  "trainingImages": 48,
  "trainingPixels": 38400,
  "trainSeeds": [
    1000,
    1001,
    1002,
    1003,
    1004,
    1005,
    1006,
    1007,
    1008,
    1009,
    1010,
    1011,
    1012,
    1013,
    1014,
    1015,
    1016,
    1017,
    1018,
    1019,
    1020,
    1021,
    1022,
    1023,
    1024,
    1025,
    1026,
    1027,
    1028,
    1029,
    1030,
    1031,
    1032,
    1033,
    1034,
    1035,
    1036,
    1037,
    1038,
    1039,
    1040,
    1041,
    1042,
    1043,
    1044,
    1045,
    1046,
    1047
  ],
  "validationSeeds": [
    9000,
    9001,
    9002,
    9003,
    9004,
    9005,
    9006,
    9007,
    9008,
    9009,
    9010,
    9011
  ],
  "losses": [
    0.09880215002309485,
    0.08721329859802529,
    0.08515781147721238,
    0.084153193809141,
    0.08344677115294877,
    0.08292070612754449,
    0.08229221732971496,
    0.08178120050529925,
    0.08163247501074686,
    0.0813188398632674,
    0.08092873666577377,
    0.08048892886686368
  ],
  "validation": {
    "images": 12,
    "pixels": 184320,
    "tp": 31896,
    "fp": 1192,
    "fn": 4179,
    "tn": 147053,
    "iou": 0.8558778544020179,
    "dice": 0.9223428711883521,
    "precision": 0.9639748549323017,
    "recall": 0.8841580041580042
  },
  "scope": "Generated phantoms only; not medical images or clinical accuracy."
}
```

## Current interface

Open Vision Lab → Segmentation Experiment to run saved weights on generated phantoms. The six-image Imaging Atlas is independent artwork, not model input or output. Regenerate with `node scripts/train-dental-vision.mjs`; test with `node --test tests/js/dentalVisionNeural.test.js`. [Current guide](DENTAL_STUDIO.md). The stored report is not a fresh CI result.
