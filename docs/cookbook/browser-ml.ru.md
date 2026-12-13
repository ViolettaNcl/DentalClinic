# Воспроизводимое клиентское ML

[Содержание](README.ru.md) · [English](browser-ml.md)

## Задача
Показать ML без передачи данных внешнему API, не выдавая синтетические метрики за реальную точность.

## Реализация
OLS оценивает семь эффектов дней недели и общий недельный тренд. Последние семь дней отложены; базовая модель копирует предыдущую неделю. Отдельная MLP сегментирует искусственные фантомы. Атлас не является входом или выходом модели.

```javascript
import { fitBookingModel, predictBookings, validateBookings } from './wwwroot/assets/js/studio/bookingML.js';
const history = Array.from({length: 28}, (_, i) =>
  [12,15,14,17,19,10,6][i % 7] + Math.floor(i / 7));
console.log(predictBookings(fitBookingModel(history), history.length));
console.log(validateBookings(history));
```
Сохранить временный .mjs в корне и выполнить node. У ряда искусственный линейный тренд, поэтому точный прогноз ожидаем и не доказывает качество на реальных записях.

## Проверка и ограничения
Запустить связанные тесты; в отдельной копии воспроизвести обучение и сравнить отчёт. Реальные пациенты, диагноз и клиническое обобщение не предусмотрены.

## Исходники и тесты

- [bookingML.js](../../wwwroot/assets/js/studio/bookingML.js)
- [visionNeural.js](../../wwwroot/assets/js/studio/visionNeural.js)
- [visionWeights.js](../../wwwroot/assets/js/studio/visionWeights.js)

- [dentalBookingML.test.js](../../tests/js/dentalBookingML.test.js)
- [dentalVisionNeural.test.js](../../tests/js/dentalVisionNeural.test.js)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
