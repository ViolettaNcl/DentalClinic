# SQL-first ассистент с проверенным ответом

[Содержание](README.ru.md) · [English](sql-first-ai.md)

## Задача
LLM может выдумывать цены и расписание, а свободный token-stream — показать непроверенный текст.

## Реализация
DentaAssistantService.AnswerAsync сначала обращается к маршрутизатору клиники. При прямом ответе Gemini не вызывается. Иначе DentaAiService обрабатывает генерацию. SSE передаёт проверенный структурированный ответ, а не произвольный поток токенов. Политика ссылок ограничивает переходы; перед платным API действуют квоты и проверка payload.

## Проверка
Известные факты, недоступный провайдер, неверный ответ, язык, небезопасные ссылки. Детерминированные тесты не требуют платных ключей.

## Компромисс
Валидация увеличивает задержку первого полезного ответа. Нет заявлений о клинической точности или сертификации.

## Исходники и тесты

- [DentaAssistantService.cs](../../Services/DentaAssistantService.cs)
- [DentaClinicRouter.cs](../../Services/DentaClinicRouter.cs)
- [DentaAiService.cs](../../Services/DentaAiService.cs)
- [DentaLinkPolicy.cs](../../Services/DentaLinkPolicy.cs)
- [ChatController.cs](../../Controllers/ChatController.cs)

- [DentaStructuredSseContractTests.cs](../../DentalClinic.Tests/Unit/DentaStructuredSseContractTests.cs)
- [DentaRegressionMatrixTests.cs](../../DentalClinic.Tests/Unit/DentaRegressionMatrixTests.cs)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
