# Dental Studio — актуальная реализация

[Документация](README.ru.md) · [English](DENTAL_STUDIO.md) · [Открыть Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html)

Срез исходников: [0a3c025](https://github.com/ViolettaNcl/DentalClinic/commit/0a3c025953327ef0dc05d3cde2dd9e8796c604a5), 13.12.2026. [CI](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337780) завершился ошибкой на JS-тестах; [CodeQL](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337804) и [Production Smoke](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49029337801) успешны. Версия на Render, применение миграции, WebGL и визуальная приёмка отдельно не подтверждены.

Studio входит в main. Образовательная страница /pages/dental-studio.html доступна из Services, помечена noindex. Исходная фотография используется как CSS-фон без принудительного увеличения, шесть карточек образуют сетку 3/2/1. Пять рабочих модулей перемещаются в один диалог без копирования DOM, с восстановлением фокуса. Smile Studio ведёт к существующему Улыбкометру. RU, EN, FR, EL, AR и RTL.

| Модуль | Функции | Код |
|---|---|---|
| 3D Anatomy | FDI, вращение, масштаб, разрез, видимость тканей | anatomyViewer.js |
| Dental Passport | Вымышленная карта из 32 позиций, история визитов | studioModel.js |
| Smile Studio | Оригинальный Smile Meter | /pages/services/cosmetic-treatments.html#smile-meter |
| Clinic Digital Twin | Перспектива, вид сверху, WebGL, SVG-план, выбор кабинетов | twinViewer.js |
| Analytics | Синтетическая история, загрузка, прогноз, MAE | bookingML.js |
| Vision Lab | Атлас шести иллюстраций и отдельный эксперимент | visionNeural.js, visionWeights.js, visionPage.js |

## Визуальная проверка

[Съёмка Render](https://github.com/ViolettaNcl/DentalClinic/actions/runs/49142210373) 13.12.2026 прошла успешно: получены реальные экраны Studio, включая WebGL анатомии/двойника и атлас/эксперимент. [Скриншоты и манифест](showcase/README.md). Это не полная клиническая, функциональная или многоязычная приёмка.

## Архитектура

ES-модули: wwwroot/assets/js/studio/. CSS: dental-studio.css → dental-studio-next.css → dental-studio-layout.css. Для Studio нет новых серверных клинических API, хранилища пациентов и платных AI-провайдеров.

Локальные Three.js и Meshopt, восемь используемых послойных GLB для 32 позиций FDI, восемь сохранённых поверхностных моделей Данди. Это типы зубов, не индивидуальные сканы. Двойник — процедурная сцена шести помещений, не реконструкция фотографий или реального здания. [Лицензии](DENTAL_STUDIO_ASSETS.md).

## Машинное обучение

OLS: семь эффектов дней недели и общий недельный тренд, 28 синтетических дней, прогноз на семь. Проверка: 21 обучающих, 7 проверочных дней.

| Метрика | Синтетическое значение |
|---|---:|
| Всего за 28 дней | 414 |
| Прогноз на семь дней | 121 |
| По дням | 16, 19, 18, 21, 23, 14, 10 |
| MAE | 0.00 |
| MAE сезонного базового алгоритма | 1.00 |

MLP 5–10–1: 48 обучающих фантомов, 38400 примеров пикселей, 12 эпох, 12 независимых проверочных фантомов. IoU 85.59%, Dice 92.23%, precision 96.40%, recall 88.42%. Это синтетические метрики, не клиническая точность. Атлас (панорама, CBCT, маска, наложение, челюсть, внутриротовой вид) не является входом или результатом модели. [Отчёт обучения](DENTAL_VISION_TRAINING.md).

## Запуск

```sh
npm ci
npm run test:js
node scripts/train-dental-vision.mjs
BASE_URL=http://localhost:5192 DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js tests/e2e/fillings-prices.spec.js
```

Сначала запустите приложение с тестовой БД. Обучение перезаписывает веса. В PowerShell задайте переменные окружения отдельно. E2E включаются явно. Проверяйте WebGL, слои, комнаты, фокус, адаптив 320–1920px, пять языков, reduced motion и загрузку цен. Реальные данные пациентов и диагнозы не предусмотрены.

[QA](QA_CHECKLIST.md) · [Миграция](DENTAL_STUDIO_FILLINGS_FIX.md) · [Развёртывание](DEPLOYMENT.md)
