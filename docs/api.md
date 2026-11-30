# API приложения «Мои заметки»

## Общая информация

Backend реализован на Node.js, TypeScript и Express.

Базовый адрес API:

http://localhost:3000

API выполняет расчёт статистики заметок.
Данные передаются из frontend в формате JSON.

Backend не подключается к Supabase,
не хранит записи и не получает токены пользователей.

## GET /api/health

Проверка доступности сервера.

Тело запроса отсутствует.

Успешный ответ: 200 OK.

```json
{
  "status": "ok"
}
```

## POST /api/summary/notes

Расчёт статистики заметок по статусам.

Content-Type: application/json

Тело запроса:

```json
{
  "items": [
    { "status": "active" },
    { "status": "active" },
    { "status": "completed" },
    { "status": "archived" }
  ]
}
```

Допустимые статусы:

- active
- completed
- archived

Максимальное количество элементов: 500.
Максимальный размер JSON: 100 КБ.

Успешный ответ: 200 OK.

```json
{
  "data": {
    "active": 2,
    "completed": 1,
    "archived": 1
  }
}
```

## Ошибки API

### 400 Bad Request

Некорректный JSON или неправильные поля.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте статусы заметок"
  }
}
```

### 404 Not Found

Неизвестный маршрут или вид сводки.

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Маршрут не найден"
  }
}
```

### 413 Payload Too Large

Превышен допустимый размер запроса.

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "Превышен допустимый размер запроса"
  }
}
```

### 500 Internal Server Error

Внутренняя ошибка сервера.

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Ошибка сервера"
  }
}
```

## Особенности безопасности

CORS разрешает frontend читать ответы API
с настроенного origin.

CORS не является механизмом авторизации.

Backend проверяет структуру полученных данных,
но не подтверждает личность отправителя.

Авторизация и CRUD продолжают работать через Supabase.

Маршрут POST /api/summary/notes используется
в лабораторной работе №8.

В лабораторной работе №9 он будет заменён
серверной сводкой с получением данных из базы.