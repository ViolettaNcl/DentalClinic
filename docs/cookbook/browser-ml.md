# Reproducible browser-side booking ML

[Cookbook](README.md) · [Русский](browser-ml.ru.md)

## Problem
A portfolio can demonstrate ML without transmitting data or purchasing a model API. It must not pretend synthetic accuracy is real-world accuracy.

## Implementation
The booking model fits weekday intercepts and a common weekly trend via OLS. The last seven days are held out; the seasonal baseline copies the previous week. The separate phantom segmentation MLP uses stored weights and synthetic images. Atlas artwork is not model input or prediction.

Run this example from the repository root with Node.js:

```javascript
import { fitBookingModel, predictBookings, validateBookings } from './wwwroot/assets/js/studio/bookingML.js';
const history = Array.from({length: 28}, (_, i) =>
  [12,15,14,17,19,10,6][i % 7] + Math.floor(i / 7));
console.log(predictBookings(fitBookingModel(history), history.length));
console.log(validateBookings(history));
```
Save as a temporary root .mjs file and run with node, or use the included model tests. This constructed series has a deterministic weekly slope; near-perfect fit is expected and not representative of actual bookings.

## Verification
Run the linked tests and, in a disposable checkout, regenerate the segmentation weights with the training script. Compare metrics against the stored report.

## Limits
No real patients, medical image dataset, treatment recommendations or live forecasting. No evidence of clinical generalization.

## Source and tests

- [bookingML.js](../../wwwroot/assets/js/studio/bookingML.js)
- [visionNeural.js](../../wwwroot/assets/js/studio/visionNeural.js)
- [visionWeights.js](../../wwwroot/assets/js/studio/visionWeights.js)

- [dentalBookingML.test.js](../../tests/js/dentalBookingML.test.js)
- [dentalVisionNeural.test.js](../../tests/js/dentalVisionNeural.test.js)

[Test strategy](../TEST_STRATEGY.md)
