# EduCourse — REST API Documentation

**Base URL:** `http://localhost:8000/school-api`

---

## Аутентификация

Все защищённые эндпоинты требуют заголовок:

```
Authorization: Bearer <token>
```

Токены действительны **24 часа**. Существует два типа токенов:
- **Admin token** — для управления контентом (Admin API)
- **User token** — для студентов (User API)

---

## Admin API

### POST /admin/login

Авторизация администратора.

**Тело запроса (JSON):**
```json
{
  "email": "admin@edu.com",
  "password": "course2025"
}
```

**Ответ 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Неверный email или пароль / пустые поля |

```json
{
  "message": "Ошибка валидации",
  "errors": {
    "email": ["Неверный email или пароль"]
  }
}
```

---

### GET /admin/courses

Список курсов с пагинацией (5 на страницу). Требует admin token.

**Query-параметры:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| `page` | number | Номер страницы (default: 1) |

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Веб-разработка с нуля",
      "description": "Полный курс по веб-разработке",
      "duration": 8,
      "price": "4999.99",
      "start_date": "01-09-2026",
      "end_date": "30-11-2026",
      "cover_url": "/school-api/uploads/mpic_abc123.jpg",
      "lessons_count": 3,
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 2,
    "per_page": 5,
    "total": 8
  }
}
```

---

### POST /admin/courses

Создание курса. Требует admin token. Формат запроса: **multipart/form-data**.

**Поля формы:**
| Поле | Тип | Обязательно | Ограничения |
|------|-----|-------------|-------------|
| `title` | string | Да | макс. 30 символов |
| `description` | string | Нет | макс. 100 символов |
| `duration` | number | Да | 1–10 (часов) |
| `price` | string | Да | ≥ 100.00, формат `150.00` |
| `start_date` | string | Да | формат `дд-мм-гггг` |
| `end_date` | string | Да | формат `дд-мм-гггг` |
| `cover` | file | Да | JPG, макс. 2 МБ |

**Ответ 201:**
```json
{
  "id": 5,
  "title": "Введение в React",
  "description": "Курс для начинающих",
  "duration": 8,
  "price": "1500.00",
  "start_date": "01-09-2026",
  "end_date": "30-11-2026",
  "cover_url": "/school-api/uploads/mpic_xyz789.jpg",
  "created_at": "2025-02-01T12:00:00.000Z",
  "updated_at": "2025-02-01T12:00:00.000Z"
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Ошибка валидации полей |
| 403 | Отсутствует или недействителен токен |

```json
{
  "message": "Ошибка валидации",
  "errors": {
    "title": ["Поле title обязательно"],
    "price": ["Формат цены: число с двумя знаками после точки (например 150.00)"],
    "cover": ["Обложка курса обязательна"]
  }
}
```

---

### GET /admin/courses/:id

Курс + список уроков. Требует admin token.

**Ответ 200:**
```json
{
  "id": 1,
  "title": "Веб-разработка с нуля",
  "description": "Полный курс",
  "duration": 8,
  "price": "4999.99",
  "start_date": "01-09-2026",
  "end_date": "30-11-2026",
  "cover_url": "/school-api/uploads/mpic_abc123.jpg",
  "lessons": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Введение в HTML",
      "content": "Основы разметки",
      "video_url": "https://super-tube.cc/video/v123456",
      "duration": 2,
      "position": 1,
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "created_at": "2025-01-15T10:00:00.000Z",
  "updated_at": "2025-01-15T10:00:00.000Z"
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Курс не найден |

---

### POST /admin/courses/:id

Обновление курса. Требует admin token. Формат запроса: **multipart/form-data** с полем `_method=PUT`.

**Поля формы:**
| Поле | Тип | Обязательно | Ограничения |
|------|-----|-------------|-------------|
| `_method` | string | Да | значение `PUT` |
| `title` | string | Да | макс. 30 символов |
| `description` | string | Нет | макс. 100 символов |
| `duration` | number | Да | 1–10 |
| `price` | string | Да | ≥ 100.00, формат `150.00` |
| `start_date` | string | Да | формат `дд-мм-гггг` |
| `end_date` | string | Да | формат `дд-мм-гггг` |
| `cover` | file | Нет | JPG, макс. 2 МБ (если не указан — старая обложка сохраняется) |

**Ответ 200:** Обновлённый объект курса (см. GET /admin/courses/:id).

---

### DELETE /admin/courses/:id

Удаление курса. Требует admin token.

**Ответ 200:**
```json
{ "message": "Курс удалён" }
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Курс не найден |
| 422 | Нельзя удалить курс с записанными пользователями |

```json
{
  "message": "Невозможно удалить курс: есть записанные пользователи"
}
```

---

### GET /admin/courses/:id/lessons

Список уроков курса. Требует admin token.

**Ответ 200:**
```json
[
  {
    "id": 1,
    "course_id": 1,
    "title": "Введение в HTML",
    "content": "Основы разметки",
    "video_url": "https://super-tube.cc/video/v123456",
    "duration": 2,
    "position": 1,
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  }
]
```

---

### POST /admin/courses/:id/lessons

Создание урока. Требует admin token. Максимум 5 уроков на курс.

**Тело запроса (JSON):**
```json
{
  "title": "Компоненты React",
  "content": "Подробное описание компонентов и их использования",
  "video_url": "https://super-tube.cc/video/v123456",
  "duration": 2
}
```

**Поля:**
| Поле | Тип | Обязательно | Ограничения |
|------|-----|-------------|-------------|
| `title` | string | Да | макс. 50 символов |
| `content` | string | Да | без ограничений |
| `video_url` | string | Нет | формат `https://super-tube.cc/video/vNNNNNN` |
| `duration` | number | Да | 1–4 (часов) |

**Ответ 201:**
```json
{
  "id": 3,
  "course_id": 1,
  "title": "Компоненты React",
  "content": "Подробное описание компонентов",
  "video_url": "https://super-tube.cc/video/v123456",
  "duration": 2,
  "position": 3,
  "created_at": "2025-02-01T12:00:00.000Z",
  "updated_at": "2025-02-01T12:00:00.000Z"
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Ошибка валидации / превышен лимит 5 уроков |

---

### GET /admin/lessons/:id

Данные урока. Требует admin token.

**Ответ 200:** Объект урока (см. выше).

---

### PUT /admin/lessons/:id

Обновление урока. Требует admin token.

**Тело запроса (JSON):** Те же поля, что и при создании.

**Ответ 200:** Обновлённый объект урока.

---

### DELETE /admin/lessons/:id

Удаление урока. Требует admin token.

**Ответ 200:**
```json
{ "message": "Урок удалён" }
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Урок не найден |
| 422 | Нельзя удалить урок: есть активные записи студентов на курс |

---

### GET /admin/enrollments

Список всех записей студентов. Требует admin token.

**Query-параметры:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| `course_id` | number | Фильтр по курсу (необязательно) |

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "student_id": 2,
      "course_id": 1,
      "enrolled_at": "15.01.2025",
      "payment_status": "success",
      "student": {
        "id": 2,
        "name": null,
        "email": "ivan@student.com"
      },
      "course": {
        "id": 1,
        "title": "Веб-разработка с нуля"
      }
    }
  ]
}
```

Статусы оплаты: `pending` | `success` | `failed`

---

### GET /admin/students/:studentId/certificate

Получение данных сертификата для студента. Требует admin token. Если сертификат ещё не создан — создаётся автоматически.

**Условие:** у студента должна быть хотя бы одна запись со статусом `success`.

**Ответ 200:**
```json
{
  "student": {
    "id": 2,
    "name": null,
    "email": "ivan@student.com"
  },
  "course": {
    "id": 1,
    "title": "Веб-разработка с нуля",
    "duration": 8
  },
  "issued_at": "15.01.2025",
  "certificate_number": "EDUC25000011"
}
```

Формат номера сертификата: `EDUC25XXXXX1` (12 символов, оканчивается на `1`).

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Студент не найден / нет оплаченных курсов |

---

## User API

### POST /registr

Регистрация нового пользователя. **Авторизация не требуется.**

**Тело запроса (JSON):**
```json
{
  "email": "student@example.com",
  "password": "Test#123"
}
```

**Требования к паролю:**
- Минимум 3 символа
- Минимум одна заглавная буква (A–Z)
- Минимум одна строчная буква (a–z)
- Минимум одна цифра (0–9)
- Минимум один спецсимвол (`_`, `#`, `!`, `%`)

**Ответ 201:**
```json
{ "success": true }
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Ошибка валидации / email уже занят |

```json
{
  "message": "Invalid fields",
  "errors": {
    "email": ["Email уже занят"],
    "password": ["Пароль должен содержать минимум одну заглавную и строчную букву, цифру и спецсимвол (_#!%)"]
  }
}
```

---

### POST /auth

Авторизация пользователя. **Авторизация не требуется.**

**Тело запроса (JSON):**
```json
{
  "email": "ivan@student.com",
  "password": "Test#123"
}
```

**Ответ 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Неверный email или пароль |

---

### GET /courses

Список курсов для студентов (пагинация 5/стр). Требует user token.

**Query-параметры:**
| Параметр | Тип | Описание |
|----------|-----|----------|
| `page` | number | Номер страницы (default: 1) |

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Веб-разработка с нуля",
      "description": "Полный курс по веб-разработке",
      "hours": 8,
      "img": "/school-api/uploads/mpic_abc123.jpg",
      "start_date": "01-09-2026",
      "end_date": "30-11-2026",
      "price": "4999.99"
    }
  ],
  "pagination": {
    "total": 2,
    "current": 1,
    "per_page": 5
  }
}
```

> `pagination.total` — общее количество **страниц** (не записей).

---

### GET /courses/:id

Список уроков курса для студентов. Требует user token.

> Этот эндпоинт возвращает **только уроки**, без метаданных курса.

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Введение в HTML",
      "description": "Основы разметки",
      "video_link": "https://super-tube.cc/video/v123456",
      "hours": 2
    }
  ]
}
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Курс не найден |

---

### POST /courses/:id/buy

Запись на курс. Требует user token.

**Тело запроса:** пустое.

**Ответ 200:**
```json
{
  "pay_url": "https://pay.school-api.example/pay?order_id=5&amount=4999.99"
}
```

Клиент парсит `order_id` и `amount` из URL для перехода на страницу оплаты.

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Курс не найден |
| 422 | Курс уже начался / вы уже записаны |

```json
{
  "message": "Invalid fields",
  "errors": {
    "course": ["Запись недоступна: курс уже начался или завершён"]
  }
}
```

```json
{
  "message": "Invalid fields",
  "errors": {
    "course": ["Вы уже записаны на этот курс"]
  }
}
```

---

### GET /orders

Список своих заказов. Требует user token.

**Ответ 200:**
```json
{
  "data": [
    {
      "id": 1,
      "payment_status": "success",
      "course": {
        "id": 1,
        "name": "Веб-разработка с нуля",
        "description": "Полный курс",
        "hours": 8,
        "img": "/school-api/uploads/mpic_abc123.jpg",
        "start_date": "01-09-2026",
        "end_date": "30-11-2026",
        "price": "4999.99"
      }
    }
  ]
}
```

Статусы: `pending` | `success` | `failed`

---

### DELETE /orders/:id

Отмена записи. Требует user token. Отмена возможна только если статус `pending` или `failed`.

**Ответ 200:**
```json
{ "status": "success" }
```

**Ошибки:**
| Код | Описание |
|-----|----------|
| 404 | Заказ не найден / не принадлежит пользователю |
| 418 | Нельзя отменить оплаченный заказ |

```json
{ "status": "was payed" }
```

---

### POST /payment-webhook

Webhook от платёжной системы. **Авторизация не требуется.** Обновляет статус заказа `pending` → `success` или `failed`.

**Тело запроса (JSON):**
```json
{
  "order_id": 5,
  "status": "success"
}
```

| Поле | Тип | Значения |
|------|-----|---------|
| `order_id` | number | ID заказа |
| `status` | string | `success` или `failed` |

**Ответ 204:** (пустой ответ)

> Некорректные данные также возвращают 204 (без ошибки).

---

### POST /check-sertificate

Проверка валидности сертификата. **Авторизация не требуется.**

**Тело запроса (JSON):**
```json
{
  "sertikate_number": "EDUC25000011"
}
```

**Ответ 200 (действительный):**
```json
{ "status": "success" }
```

**Ответ 200 (недействительный):**
```json
{ "status": "failed" }
```

Логика:
- Номер оканчивается на `1` → `success`
- Номер оканчивается на `2` → `failed`
- Прочие → поиск в БД

**Ошибки:**
| Код | Описание |
|-----|----------|
| 422 | Поле `sertikate_number` не указано |

---

## Коды ошибок

| Код | Описание |
|-----|----------|
| 403 | Отсутствует или недействителен токен авторизации |
| 404 | Ресурс не найден |
| 418 | Нельзя отменить оплаченный заказ |
| 422 | Ошибка валидации |
| 500 | Внутренняя ошибка сервера |

Формат ошибок валидации:
```json
{
  "message": "Ошибка валидации",
  "errors": {
    "fieldName": ["Текст ошибки"]
  }
}
```

---

## Сводная таблица эндпоинтов

| Метод | Путь | Авторизация | Описание |
|-------|------|-------------|----------|
| POST | `/admin/login` | — | Вход администратора |
| GET | `/admin/courses` | Admin | Список курсов |
| POST | `/admin/courses` | Admin | Создать курс |
| GET | `/admin/courses/:id` | Admin | Курс + уроки |
| POST | `/admin/courses/:id` + `_method=PUT` | Admin | Обновить курс |
| DELETE | `/admin/courses/:id` | Admin | Удалить курс |
| GET | `/admin/courses/:id/lessons` | Admin | Уроки курса |
| POST | `/admin/courses/:id/lessons` | Admin | Создать урок |
| GET | `/admin/lessons/:id` | Admin | Урок |
| PUT | `/admin/lessons/:id` | Admin | Обновить урок |
| DELETE | `/admin/lessons/:id` | Admin | Удалить урок |
| GET | `/admin/enrollments` | Admin | Записи студентов |
| GET | `/admin/students/:id/certificate` | Admin | Сертификат студента |
| POST | `/registr` | — | Регистрация |
| POST | `/auth` | — | Вход пользователя |
| GET | `/courses` | User | Список курсов |
| GET | `/courses/:id` | User | Уроки курса |
| POST | `/courses/:id/buy` | User | Записаться на курс |
| GET | `/orders` | User | Мои заказы |
| DELETE | `/orders/:id` | User | Отменить заказ |
| POST | `/payment-webhook` | — | Webhook оплаты |
| POST | `/check-sertificate` | — | Проверить сертификат |

---

## Тестовые данные

| Роль | Email | Пароль |
|------|-------|--------|
| Администратор | `admin@edu.com` | `course2025` |
| Студент | `ivan@student.com` | `Test#123` |
| Студент | `maria@student.com` | `Test#123` |
| Студент | `alexey@student.com` | `Test#123` |
| Студент | `misha@student.ru` | `Test#123` |
