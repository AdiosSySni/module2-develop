# EduCourse — REST API Documentation

## Обзор

Платформа EduCourse предоставляет два независимых API:

- **Admin API** — управление курсами, уроками и просмотр заявок студентов. Требует авторизации администратора.
- **User API** — регистрация, авторизация, каталог курсов, покупка и получение сертификатов. Частично публичный.

---

## Базовый URL

```
http://localhost:8000/school-api
```

В dev-режиме клиент проксирует `/school-api/*` → `localhost:8000` через Vite proxy.

---

## Аутентификация

| Роль | Хранилище | Заголовок |
|------|-----------|-----------|
| Администратор | `localStorage.admin_token` | `Authorization: Bearer <adminToken>` |
| Студент | `localStorage.user_token` | `Authorization: Bearer <userToken>` |

Оба токена — JWT с временем жизни 24 часа.
При получении `403 Forbidden` соответствующий токен удаляется, клиент перенаправляется на страницу входа.

**Тестовые учётные данные (seed):**
- Admin: `admin@edu.com` / `course2025`
- Students: `ivan@student.com`, `maria@student.com`, `alexey@student.com` / `Test#123`

---

## Клиентские маршруты (SPA)

Базовый путь SPA: `/edu-courses/`

### Публичные маршруты

| Путь | Компонент | Описание |
|------|-----------|----------|
| `/login` | `UnifiedLoginPage` | Единая форма входа для администратора и студента. По полю `role` в ответе перенаправляет на нужный раздел. |
| `/register` | `UnifiedRegisterPage` | Регистрация нового студента. |

Аутентифицированные пользователи с этих страниц перенаправляются в свой раздел автоматически.

### Маршруты администратора

Требуют `admin_token`. При отсутствии — редирект на `/login`.

| Путь | Компонент | Описание |
|------|-----------|----------|
| `/admin/courses` | `CoursesPage` | Пагинированный список курсов (5/стр). |
| `/admin/courses/create` | `CourseFormPage` | Форма создания курса (multipart/form-data с обложкой). |
| `/admin/courses/:id` | `CourseDetailPage` | Детальная страница курса со списком уроков. |
| `/admin/courses/:id/edit` | `CourseFormPage` | Форма редактирования курса. |
| `/admin/courses/:id/lessons/create` | `LessonFormPage` | Форма создания урока. |
| `/admin/courses/:id/lessons/:lessonId/edit` | `LessonFormPage` | Форма редактирования урока. |
| `/admin/students` | `StudentsPage` | Список всех заказов студентов с фильтром по курсу. |
| `/admin/students/:studentId/certificate` | `CertificatePage` | Просмотр и печать сертификата студента. |

### Маршруты студента

Требуют `user_token`. При отсутствии — редирект на `/login`.

| Путь | Компонент | Описание |
|------|-----------|----------|
| `/student/courses` | `StudentCoursesPage` | Каталог курсов с пагинацией. |
| `/student/courses/:id` | `StudentCourseDetailPage` | Детальная страница курса: список уроков и кнопка покупки. |
| `/student/payment` | `PaymentPage` | Форма оплаты (имитация). Принимает только карту `8888 0000 0000 1111`. |
| `/student/cabinet` | `CabinetPage` | Личный кабинет: список заказов со статусами и действиями. |

---

## REST API — Эндпоинты сервера

### 1. Аутентификация

#### POST `/auth` — Единая авторизация ✅ *в задании*

Авторизует как администратора, так и студента. Сначала проверяется таблица `Admin`, затем `User`.

**Auth:** нет
**Body:**
```json
{ "email": "admin@edu.com", "password": "course2025" }
```
**Ответ 200:**
```json
{ "token": "eyJ...", "role": "admin" }
```
```json
{ "token": "eyJ...", "role": "user" }
```
**Ошибки:**
- `422` — неверный email/пароль или незаполненные поля

---

#### POST `/registr` — Регистрация студента ✅ *в задании*

**Auth:** нет
**Body:**
```json
{ "email": "student@example.com", "password": "Test#123" }
```
**Ответ 201:**
```json
{ "success": true }
```
**Валидация пароля:** мин. 3 символа, обязательны: заглавная (A–Z), строчная (a–z), цифра (0–9), спецсимвол (`_#!%`).
**Ошибки:**
- `422` — ошибка валидации: `{ message, errors: { email?, password? } }`

---

### 2. Admin API

Все эндпоинты требуют заголовок `Authorization: Bearer <adminToken>`.

#### GET `/admin/courses` — Список курсов ✅ *в задании*

**Query:** `?page=N` (по умолчанию 1, 5 записей на страницу)

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Веб-разработка с нуля",
      "description": "...",
      "duration": 8,
      "price": "4999.99",
      "start_date": "01-09-2026",
      "end_date": "30-11-2026",
      "cover_url": "/school-api/uploads/mpic_uuid.jpg",
      "lessons_count": 3,
      "created_at": "...",
      "updated_at": "..."
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "per_page": 5,
    "total": 1
  }
}
```
> ⚠ `meta.total` = общее кол-во **записей** (не страниц). Отличается от User API.

---

#### POST `/admin/courses` — Создание курса ✅ *в задании*

**Content-Type:** `multipart/form-data`
**Body (form fields):**

| Поле | Тип | Обязательно | Ограничения |
|------|-----|-------------|-------------|
| `title` | string | ✅ | макс. 30 символов |
| `description` | string | — | макс. 100 символов |
| `duration` | integer | ✅ | 1–10 (часов) |
| `price` | decimal | ✅ | формат `N.NN`, мин. 100.00 |
| `start_date` | string | ✅ | формат `дд-мм-гггг` |
| `end_date` | string | ✅ | формат `дд-мм-гггг` |
| `cover` | file (JPG) | ✅ | только JPEG, макс. 2 МБ |

**Ответ 201:** объект курса (без `lessons`, с `lessons_count: 0`)
**Ошибки:** `422 { message, errors }` — при ошибке валидации

---

#### GET `/admin/courses/:id` — Детальная страница курса ✅ *в задании*

**Ответ 200:**
```json
{
  "id": 1,
  "title": "...",
  "description": "...",
  "duration": 8,
  "price": "4999.99",
  "start_date": "01-09-2026",
  "end_date": "30-11-2026",
  "cover_url": "...",
  "lessons": [
    {
      "id": 1, "course_id": 1, "title": "...", "content": "...",
      "video_url": "https://super-tube.cc/video/v123456",
      "duration": 2, "position": 1, "created_at": "...", "updated_at": "..."
    }
  ],
  "created_at": "...",
  "updated_at": "..."
}
```
**Ошибки:** `404` — курс не найден

---

#### POST `/admin/courses/:id` — Обновление курса ✅ *в задании*

Обновление через `POST` с полем `_method=PUT` в теле FormData (для поддержки загрузки файла).

**Content-Type:** `multipart/form-data`
**Body:** те же поля, что при создании, плюс `_method=PUT`. Поле `cover` необязательно — без него старая обложка сохраняется.

**Ответ 200:** обновлённый объект курса
**Ошибки:** `404`, `422 { message, errors }`

---

#### DELETE `/admin/courses/:id` — Удаление курса ✅ *в задании*

**Ответ 200:**
```json
{ "message": "Курс удалён" }
```
**Ошибки:**
- `422` — нельзя удалить: у курса есть записанные студенты
- `404` — курс не найден

---

#### GET `/admin/courses/:id/lessons` — Список уроков курса ➕ *дополнительно*

**Ответ 200:** массив объектов уроков, упорядоченных по `position`
```json
[
  { "id": 1, "course_id": 1, "title": "...", "content": "...", "video_url": null, "duration": 2, "position": 1, "created_at": "...", "updated_at": "..." }
]
```

---

#### POST `/admin/courses/:id/lessons` — Создание урока ✅ *в задании*

**Content-Type:** `application/json`
**Body:**

| Поле | Тип | Обязательно | Ограничения |
|------|-----|-------------|-------------|
| `title` | string | ✅ | макс. 50 символов |
| `content` | string | ✅ | — |
| `video_url` | string | — | формат `https://super-tube.cc/video/vNNNNNN` |
| `duration` | integer | ✅ | 1–4 (часов) |

**Ответ 201:** объект созданного урока
**Ошибки:**
- `422` — ошибка валидации или превышен лимит уроков (макс. 5 на курс)
- `404` — курс не найден

---

#### GET `/admin/lessons/:id` — Получение урока ➕ *дополнительно*

**Ответ 200:** объект урока
**Ошибки:** `404` — урок не найден

---

#### PUT `/admin/lessons/:id` — Обновление урока ✅ *в задании*

**Content-Type:** `application/json`
**Body:** те же поля, что при создании (все обязательны, кроме `video_url`).

**Ответ 200:** обновлённый объект урока
**Ошибки:** `404`, `422`

---

#### DELETE `/admin/lessons/:id` — Удаление урока ✅ *в задании*

**Ответ 200:**
```json
{ "message": "Урок удалён" }
```
**Ошибки:**
- `422` — нельзя удалить: на курс есть активные записи студентов
- `404` — урок не найден

---

#### GET `/admin/orders` — Список заказов студентов ✅ *в задании*

**Query:** `?course_id=N` (опционально — фильтр по курсу)

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 5,
      "student_id": 2,
      "course_id": 1,
      "enrolled_at": "19.02.2026",
      "payment_status": "success",
      "student": { "id": 2, "name": "Иван Иванов", "email": "ivan@student.com" },
      "course": { "id": 1, "title": "Веб-разработка с нуля" }
    }
  ]
}
```
> Пагинация отсутствует — возвращаются все заказы.

---

#### GET `/admin/students/:studentId/certificate` — Сертификат студента ➕ *дополнительно*

Генерирует сертификат при первом обращении (если у студента есть оплаченный курс). При повторном — возвращает уже существующий.

**Ответ 200:**
```json
{
  "student": { "id": 2, "name": "Иван Иванов", "email": "ivan@student.com" },
  "course": { "id": 1, "title": "Веб-разработка с нуля", "duration": 8 },
  "issued_at": "19.02.2026",
  "certificate_number": "EDUC2512341"
}
```
**Ошибки:**
- `404` — студент не найден или нет ни одного оплаченного заказа

---

### 3. User API

#### GET `/courses` — Каталог курсов ✅ *в задании*

**Auth:** `user_token`
**Query:** `?page=N`

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Веб-разработка с нуля",
      "description": "...",
      "hours": 8,
      "img": "/school-api/uploads/mpic_uuid.jpg",
      "start_date": "01-09-2026",
      "end_date": "30-11-2026",
      "price": "4999.99"
    }
  ],
  "pagination": {
    "total": 1,
    "current": 1,
    "per_page": 5
  }
}
```
> ⚠ Поля называются иначе, чем в Admin API: `name` вместо `title`, `hours` вместо `duration`, `img` вместо `cover_url`.
> ⚠ `pagination.total` = кол-во **страниц** (не записей). Отличается от Admin API.

---

#### GET `/courses/:id` — Уроки курса ✅ *в задании*

**Auth:** `user_token`

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Введение в HTML",
      "description": "Основы разметки HTML5",
      "video_link": "https://super-tube.cc/video/v123456",
      "hours": 2
    }
  ]
}
```
> ⚠ Возвращаются ТОЛЬКО уроки. Метаданные курса (название, цена, даты) **не возвращаются**. Клиент передаёт данные курса через `navigate(..., { state: { course } })`.
> Поля уроков: `name` (не `title`), `video_link` (не `video_url`), `hours` (не `duration`).

---

#### POST `/courses/:id/buy` — Запись на курс ✅ *в задании*

**Auth:** `user_token`

**Ответ 200:**
```json
{ "pay_url": "https://pay.school-api.example/pay?order_id=5&amount=4999.99" }
```
Клиент извлекает `order_id` и `amount` из `pay_url` через `new URL(pay_url).searchParams`.

**Ошибки:**
- `422 { message: 'Invalid fields', errors: { course: ['...'] } }` — курс уже начался или студент уже записан
- `404` — курс не найден

---

#### GET `/orders` — Мои заказы ✅ *в задании*

**Auth:** `user_token`

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 5,
      "payment_status": "pending",
      "course": {
        "id": 1, "name": "Веб-разработка с нуля", "description": "...",
        "hours": 8, "img": "...", "start_date": "...", "end_date": "...", "price": "4999.99"
      }
    }
  ]
}
```
Статусы заказа: `pending` | `success` | `failed`

---

#### GET `/orders/:id` — Отмена заказа ✅ *в задании*

**Auth:** `user_token`
> ⚠ Метод GET (не DELETE) — намеренное решение по заданию.

Отмена доступна только для статусов `pending` и `failed`. Удаляет запись из БД.

**Ответ 200:**
```json
{ "status": "success" }
```
**Ошибки:**
- `418 { "status": "was payed" }` — нельзя отменить оплаченный заказ
- `404` — заказ не найден или принадлежит другому студенту

---

#### POST `/payment-webhook` — Вебхук платёжной системы ✅ *в задании*

**Auth:** нет
**Body:**
```json
{ "order_id": 5, "status": "success" }
```
```json
{ "order_id": 5, "status": "failed" }
```

Обновляет статус заказа с `pending` на `success` или `failed` (только из состояния `pending`).

**Ответ при `status: "success"` — 200:**
```json
{ "orderId": 5, "status": "success" }
```
**Ответ при `status: "failed"` — 204 No Content**

> Клиентская логика: форма оплаты на странице `/student/payment` проверяет реквизиты карты (`8888 0000 0000 1111`) на стороне **клиента**. При вводе корректной карты отправляет `status: "success"`, при нажатии «Отменить» — `status: "failed"`.

---

#### POST `/create-sertificate` — Создание сертификата ✅ *в задании*

**Auth:** нет
**Body:**
```json
{ "student_id": 2, "course_id": 1 }
```

Требует наличие заказа со статусом `success` для пары `student_id + course_id`. При повторном вызове возвращает тот же номер.

**Ответ 200:**
```json
{ "course_number": "EDUC2512341" }
```
Формат: `EDUC25` + 5 случайных цифр + `1`. Длина — 12 символов. Всегда оканчивается на `1`.

**Ошибки:**
- `404` — нет оплаченного заказа для указанной пары
- `422` — не переданы `student_id` или `course_id`

---

#### POST `/check-sertificate` — Проверка сертификата ✅ *в задании*

**Auth:** нет
**Body:**
```json
{ "sertikate_number": "EDUC2512341" }
```
> ⚠ Намеренная опечатка в имени поля (`sertikate_number`) — соответствует заданию.

Логика проверки: если номер **оканчивается на `1`** — действителен.

**Ответ 200:**
```json
{ "status": "success" }
```
```json
{ "status": "failed" }
```
**Ошибки:**
- `422` — поле `sertikate_number` не передано

---

## Сводная таблица эндпоинтов

| # | Метод | Путь | Auth | В задании |
|---|-------|------|------|-----------|
| 1 | POST | `/auth` | — | ✅ |
| 2 | POST | `/registr` | — | ✅ |
| 3 | GET | `/admin/courses` | admin | ✅ |
| 4 | POST | `/admin/courses` | admin | ✅ |
| 5 | GET | `/admin/courses/:id` | admin | ✅ |
| 6 | POST | `/admin/courses/:id` (PUT) | admin | ✅ |
| 7 | DELETE | `/admin/courses/:id` | admin | ✅ |
| 8 | GET | `/admin/courses/:id/lessons` | admin | ➕ |
| 9 | POST | `/admin/courses/:id/lessons` | admin | ✅ |
| 10 | GET | `/admin/lessons/:id` | admin | ➕ |
| 11 | PUT | `/admin/lessons/:id` | admin | ✅ |
| 12 | DELETE | `/admin/lessons/:id` | admin | ✅ |
| 13 | GET | `/admin/orders` | admin | ✅ |
| 14 | GET | `/admin/students/:id/certificate` | admin | ➕ |
| 15 | GET | `/courses` | user | ✅ |
| 16 | GET | `/courses/:id` | user | ✅ |
| 17 | POST | `/courses/:id/buy` | user | ✅ |
| 18 | GET | `/orders` | user | ✅ |
| 19 | GET | `/orders/:id` | user | ✅ |
| 20 | POST | `/payment-webhook` | — | ✅ |
| 21 | POST | `/create-sertificate` | — | ✅ |
| 22 | POST | `/check-sertificate` | — | ✅ |

**Легенда:** ✅ предусмотрено заданием · ➕ реализовано дополнительно

---

## Ключевые особенности реализации

### Различия Admin API vs User API

| Аспект | Admin API | User API |
|--------|-----------|----------|
| Поле названия курса | `title` | `name` |
| Поле длительности курса | `duration` | `hours` |
| Поле обложки | `cover_url` | `img` |
| Поле названия урока | `title` | `name` |
| Поле длительности урока | `duration` | `hours` |
| Поле ссылки на видео | `video_url` | `video_link` |
| Пагинация — `total` | кол-во **записей** | кол-во **страниц** |
| Пагинация — ключ | `meta` | `pagination` |

### Формат дат курса

Даты хранятся в БД как строки `VARCHAR(10)` в формате `дд-мм-гггг` (например, `01-09-2026`). Возвращаются клиенту в том же виде. Поле `enrolled_at` в заказах возвращается в формате `дд.мм.гггг`.

### Обновление курса через POST

Эндпоинт `POST /admin/courses/:id` обрабатывает обновление курса вместо `PUT` — чтобы поддерживать `multipart/form-data` для загрузки файла. В теле передаётся `_method=PUT`.

### Платёжная симуляция

Клиент проверяет номер карты локально: единственные корректные реквизиты — `8888 0000 0000 1111`. Сервер о реквизитах не знает — принимает только итоговый `status: "success" | "failed"`.

### Сертификаты

- Номер генерируется при первом запросе, при повторном возвращается тот же.
- Формат: `EDUC25` + 5 цифр + `1` (итого 12 символов, всегда заканчивается на `1`).
- Проверка `/check-sertificate` реализована упрощённо: действителен любой номер, оканчивающийся на `1`.

### HTTP 418 для оплаченных заказов

При попытке отменить уже оплаченный заказ сервер отвечает `418 I'm a Teapot` с телом `{ "status": "was payed" }`. Клиент обрабатывает этот статус и показывает сообщение об ошибке.
