# Практические сценарии API

[Документация](README.ru.md) · [English](API_RECIPES.md) · [Справочник API](API.md)

Все примеры предназначены для отдельного локального экземпляра. На Windows используйте curl.exe и адаптируйте синтаксис Bash. JWT не возвращается JavaScript при входе: браузер получает защищённую cookie.

## 1. Чтение каталога

```bash
BASE=http://localhost:5192
curl -fsS "$BASE/health"
curl -fsS "$BASE/api/clinic/profile"
curl -fsS -D - "$BASE/api/doctor"
curl -fsS -D - "$BASE/api/service"
```

Для исправного экземпляра ожидается HTTP 200, публичные JSON-проекции и при необходимости заголовок усечения. Отсутствующие настройки клиники не выдумываются. При 503 проверьте зависимости, не запускайте агрессивные повторы.

## 2. Сессия пациента

Создайте тестовый аккаунт в локальном UI или через [Postman](DentalClinic.postman_collection.json). Bash-пример с jq не требует вводить пароль прямо в команду.

```bash
umask 077
JAR=$(mktemp)
trap 'rm -f "$JAR"' EXIT
read -r -p "Local test email: " EMAIL
read -r -s -p "Local test password: " PASSWORD; printf '\n'
jq -n --arg email "$EMAIL" --arg password "$PASSWORD" \
  '{email:$email,password:$password}' |
  curl -fsS -c "$JAR" -H "Origin: $BASE" \
    -H 'Content-Type: application/json' --data-binary @- "$BASE/api/auth/login"
unset PASSWORD
curl -fsS -b "$JAR" "$BASE/api/auth/session"
curl -fsS -b "$JAR" "$BASE/api/notification/unread-count"
curl -fsS -b "$JAR" -c "$JAR" -H "Origin: $BASE" \
  -X POST "$BASE/api/auth/logout"
curl -sS -o /dev/null -w '%{http_code}\n' -b "$JAR" "$BASE/api/auth/session"
```

После выхода ожидается 401. Не публикуйте cookie; удаляйте файл после проверки. Для администратора нужны отдельные учётные данные и cookie-файл.

## 3. Доступ и конфликты

| Локальное действие | Ожидаемый контракт |
|---|---|
| GET /api/appointmentrequest/admin/all без сессии | 401 |
| Тот же запрос с ролью Patient | 403 |
| Запрос записей другого пациента | Отказ по владению |
| Две корректные конфликтующие заявки на один слот | Одна успешная операция, вторая конфликтует; проверить SQL |
| Слишком длинный период экспорта | 400; при превышении лимита строк — 422 |
| Превышение квоты в изолированной production-like среде | 429; учитывать Retry-After |

Возьмите тела запросов из Postman, подставьте актуальные локальные ID, даты и часовой пояс клиники. После сетевого сбоя сначала проверьте сохранённое состояние. InMemory-тесты не доказывают конкурентные гарантии SQL.

## 4. Диагностика

| Код | Следующий шаг |
|---|---|
| 401 | Срок сессии, cookie, host, вход под нужной ролью |
| 403 | Авторизация, Origin и владение |
| 409 | Обновить доступность; не перезаписывать состояние |
| 429 | Учитывать Retry-After, остановить неожиданную нагрузку |
| 503 | Проверить подключение к БД, health и очищенные логи |

[Стратегия тестирования](TEST_STRATEGY.ru.md) · [Runbook](OPERATIONS_RUNBOOK.ru.md). При подготовке этой документации команды не запускались на работающем приложении.
