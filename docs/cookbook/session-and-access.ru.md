# Cookie-сессии и проверка владельца

[Содержание](README.ru.md) · [English](session-and-access.md)

## Задача
Скрытие кнопок не защищает API. Токены в доступном JS хранилище повышают риск компрометации.

## Реализация
Подписанный HS256 JWT содержит идентификатор, роль, версию токена, expiry и jti. HttpOnly-cookie недоступна JS. Сервер проверяет подпись, версию, роль и владельца ресурса. Проверка origin применяется к небезопасным запросам с cookie. Сбой БД не должен автоматически трактоваться как неверный пароль или выход.

## Проверка
На синтетических аккаунтах проверить разные роли, доступ к чужим ресурсам, отзыв сессии и отказ БД. Ограничения MFA, восстановления доступа и распределённого отзыва описаны в Security Guide.

## Переиспользование
Разделять аутентификацию, авторизацию и владение ресурсом. Не переносить секреты в примеры.

## Исходники и тесты

- [JwtTokenService.cs](../../Services/JwtTokenService.cs)
- [TokenVersionCache.cs](../../Services/TokenVersionCache.cs)
- [AuthController.cs](../../Controllers/AuthController.cs)
- [Program.cs](../../Program.cs)

- [AuthControllerTests.cs](../../DentalClinic.Tests/Integration/AuthControllerTests.cs)
- [DatabaseFailureSemanticsTests.cs](../../DentalClinic.Tests/Unit/DatabaseFailureSemanticsTests.cs)

[Стратегия тестирования](../TEST_STRATEGY.ru.md)
