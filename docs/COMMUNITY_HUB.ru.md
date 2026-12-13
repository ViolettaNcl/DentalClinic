# Центр сообщества

[Документация](README.ru.md) · [English](COMMUNITY_HUB.md) · [Contributing](../CONTRIBUTING.md) · [Правила поведения](../CODE_OF_CONDUCT.md)

В DentalClinic полезны не только изменения backend: документация, локализация, доступность, тестовые фикстуры и воспроизводимость также важны для качества проекта.

| Направление | С чего начать | Проверка |
|---|---|---|
| Документация | [Портал](DOCUMENTATION_PORTAL.ru.md), [стиль](DOCUMENTATION_STYLE.md) | Ссылки, два языка, сборка |
| Frontend | [Браузерная лаборатория](LOCAL_BROWSER_REGRESSION.ru.md), [карта продукта](PRODUCT_MAP.ru.md) | JS и локальный Chromium |
| Backend | [Архитектура](ARCHITECTURE.md), [API](API_RECIPES.ru.md) | .NET, отдельная SQL-среда |
| ML | [Research Lab](RESEARCH_LAB.ru.md) | Воспроизвести отчёт и график, не настраивать по holdout |
| QA и DevOps | [Release Center](RELEASE_CENTER.ru.md), [runbook](OPERATIONS_RUNBOOK.ru.md) | Проверки с точной ревизией |

## Первый вклад

Посмотрите [открытые задачи](https://github.com/ViolettaNcl/DentalClinic/issues) и [good first issue](https://github.com/ViolettaNcl/DentalClinic/labels/good%20first%20issue). Возможные небольшие задачи: улучшить один двуязычный пример и проверить ссылки; добавить детерминированную регрессию известного edge case; проверить клавиатуру или RTL в локальной фикстуре. Это идеи, а не утверждение, что задачи уже созданы.

Большие изменения сначала согласуются через issue с критериями приёмки. Не дублируйте открытые работы. В pull request укажите ревизию, способ проверки, ограничения и влияние на безопасность, данные и локализацию.

Используйте существующие метки bug, documentation, enhancement, question и good first issue. Никаких обещаний срока реакции или выпуска. Не публикуйте данные реальных пациентов, секреты и необработанные логи. Об уязвимости сообщайте по [закрытой процедуре](../SECURITY.md). Реальная эксплуатация отдельно регулируется [commercial gate](COMPLIANCE_RELEASE_GATE.md).
