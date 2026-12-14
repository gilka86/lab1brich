# Публикация full-stack приложения

## Общая информация

Приложение для заметок и напоминаний
«Не забудь, а то забудешь».

Frontend: React, TypeScript, Vite.
Backend: Node.js, Express, TypeScript.
База данных и авторизация: Supabase.

## Публичные адреса

- Frontend: [адрес frontend]
- Backend: [адрес backend]
- Health: [адрес backend]/api/health
- Репозиторий: [адрес GitHub]

## Backend

Платформа: Render Web Service.

Root Directory: backend.

Build Command:

```bash
npm ci && npm run build
```

Start Command:

```bash
npm start
```

Версия Node.js: 24.18.0.

Сервер получает PORT из окружения
и слушает интерфейс 0.0.0.0.

Переменные окружения:

- SUPABASE_URL
- SUPABASE_PUBLISHABLE_KEY
- FRONTEND_ORIGIN
- PORT
- HOST
- NODE_VERSION

CORS разрешает запросы с публичного
адреса frontend.

## Frontend

Платформа: Render Static Site.

Root Directory: frontend.

Build Command:

```bash
npm ci && npm run build
```

Publish Directory: dist.

Переменные окружения:

- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY
- VITE_API_BASE_URL
- NODE_VERSION

Переменные VITE_ используются
во время сборки приложения.

VITE_API_BASE_URL содержит адрес backend
без завершающего /api.

## SPA fallback

Настроено правило Rewrite:

/* -> /index.html

Правило обеспечивает открытие внутренних
маршрутов React Router после обновления страницы.

## Supabase

Используется существующий проект Supabase.

Порядок применения миграций:

1. supabase/migrations/202611091001_initial_schema.sql
2. supabase/migrations/202611162319_notes_owner_policies.sql
3. supabase/migrations/202611231200_lab7_notes_filters.sql

Заполнение справочника:

supabase/seed.sql

Доступ к личным заметкам ограничивается
политиками RLS.

## Supabase Auth

Site URL:

[адрес frontend]

Redirect URLs:

- [адрес frontend]/**
- http://localhost:5173/**
- http://localhost:4173/**

## Сценарий демонстрации

1. Открыть публичное приложение.
2. Зарегистрироваться или войти.
3. Создать заметку через Node API.
4. Обновить страницу.
5. Открыть и изменить заметку.
6. Изменить категорию заметки.
7. Проверить фильтры.
8. Рассчитать личную сводку.
9. Проверить изоляцию двух аккаунтов.
10. Удалить заметку и выйти.

## Ограничения

Бесплатный Web Service Render переходит
в спящий режим после периода неактивности.

Первый запрос после простоя может
выполняться дольше обычного.

Реальные файлы окружения, секретные ключи,
пароли и токены не хранятся в Git.