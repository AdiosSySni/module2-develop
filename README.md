# EduCourse — Административная панель

Проект для регионального этапа чемпионата **«Профессионалы»**.
Участники разрабатывают REST API сервер, который обслуживает готовый React-клиент.

---

## Структура проекта

```
module2/
├── client/          # React-приложение (медиафайлы — шаблон для участников)
└── server/          # Express REST API (разрабатывается участниками)
```

---

## Клиент (`/`)

### Технологии

- React 18 + Vite 5
- React Router v6 (`basename="/course-admin"`)
- Axios (JWT-интерцептор, обработка 403/422)

### Структура

```
src/
├── api/
│   └── client.js              # Все API-вызовы, axios-инстанс
├── contexts/
│   └── AuthContext.jsx         # JWT-токен (localStorage), login/logout
├── components/
│   ├── Layout.jsx              # Сайдбар + навигация
│   ├── PrivateRoute.jsx        # Защита маршрутов
│   ├── Pagination.jsx          # Пагинация (5 на страницу)
│   └── FormField.jsx           # Поле с меткой + ошибкой (422)
└── pages/
    ├── LoginPage.jsx            # Авторизация (admin@edu.com / course2025)
    ├── CoursesPage.jsx          # Список курсов, удаление
    ├── CourseFormPage.jsx       # Создание / редактирование курса
    ├── CourseDetailPage.jsx     # Детали курса + список уроков
    ├── LessonFormPage.jsx       # Создание / редактирование урока
    ├── StudentsPage.jsx         # Студенты и записи (фильтр по курсу)
    └── CertificatePage.jsx      # Печать сертификата
```

### Маршруты

| Путь                                               | Страница             |
| -------------------------------------------------- | -------------------- |
| `/course-admin/login`                              | Авторизация          |
| `/course-admin/courses`                            | Список курсов        |
| `/course-admin/courses/create`                     | Создание курса       |
| `/course-admin/courses/:id`                        | Детали курса         |
| `/course-admin/courses/:id/edit`                   | Редактирование курса |
| `/course-admin/courses/:id/lessons/create`         | Создание урока       |
| `/course-admin/courses/:id/lessons/:lessonId/edit` | Редактирование урока |
| `/course-admin/students`                           | Студенты и записи    |
| `/course-admin/students/:studentId/certificate`    | Сертификат (печать)  |

---

## Сервер (`/server`)

### Технологии

- Node.js + Express 4
- Prisma ORM (MySQL)
- bcryptjs, jsonwebtoken, multer

### Структура

```
server/
├── .env                        # Переменные окружения (не коммитить)
├── .env.example                # Шаблон переменных
├── package.json
├── prisma/
│   ├── schema.prisma           # Схема БД (5 моделей)
│   └── seed.js                 # Начальные данные
├── uploads/                    # Загруженные обложки курсов (mpic_*.jpg)
├── postman/
│   └── EduCourse.postman_collection.json
└── src/
    ├── server.js               # Точка входа
    ├── app.js                  # Express-приложение
    ├── db.js                   # Singleton PrismaClient
    ├── middleware/
    │   ├── auth.js             # Bearer JWT → 403
    │   └── errorHandler.js     # Глобальный обработчик ошибок
    ├── routes/
    │   ├── auth.js
    │   ├── courses.js
    │   ├── lessons.js
    │   ├── enrollments.js
    │   └── students.js
    └── controllers/
        ├── authController.js
        ├── coursesController.js
        ├── lessonsController.js
        ├── enrollmentsController.js
        └── studentsController.js
```

### База данных

| Таблица        | Описание                                                          |
| -------------- | ----------------------------------------------------------------- |
| `admins`       | Администраторы (email, bcrypt-пароль)                             |
| `courses`      | Курсы (title ≤30, description ≤100, duration 1–10, price ≥100.00) |
| `lessons`      | Уроки курса (title ≤50, duration 1–4, max 5 на курс)              |
| `students`     | Студенты (name, email unique)                                     |
| `enrollments`  | Записи (статус: pending / paid / failed)                          |
| `certificates` | Сертификаты (номер: `EDUC25XXXXX1`, 12 символов)                  |

### API-эндпоинты

| Метод  | Путь                                         | Описание                         |
| ------ | -------------------------------------------- | -------------------------------- |
| POST   | `/school-api/admin/login`                    | Авторизация → JWT                |
| GET    | `/school-api/admin/courses?page=N`           | Список курсов (5/стр)            |
| POST   | `/school-api/admin/courses`                  | Создание курса (multipart)       |
| GET    | `/school-api/admin/courses/:id`              | Курс + уроки                     |
| POST   | `/school-api/admin/courses/:id`              | Обновление курса (`_method=PUT`) |
| DELETE | `/school-api/admin/courses/:id`              | Удаление курса                   |
| GET    | `/school-api/admin/courses/:id/lessons`      | Уроки курса                      |
| POST   | `/school-api/admin/courses/:id/lessons`      | Создание урока                   |
| GET    | `/school-api/admin/lessons/:id`              | Урок                             |
| PUT    | `/school-api/admin/lessons/:id`              | Обновление урока                 |
| DELETE | `/school-api/admin/lessons/:id`              | Удаление урока                   |
| GET    | `/school-api/admin/enrollments?course_id=N`  | Записи студентов                 |
| GET    | `/school-api/admin/students/:id/certificate` | Данные сертификата               |

Все эндпоинты, кроме `/login`, требуют заголовок:
`Authorization: Bearer <token>`

---

## Запуск

### 1. Клиент (React)

```bash
# В корне проекта (module2/)
npm install
npm run dev
# Доступен: http://localhost:5173/course-admin/
```

Переменные окружения (`.env` в корне):

```
VITE_API_BASE=http://localhost:8000/school-api
VITE_API_PROXY_TARGET=http://localhost:8000
```

### 2. Сервер (Express)

```bash
cd server
npm install

# Заполнить .env (скопировать из .env.example)
# DATABASE_URL, JWT_SECRET, PORT

# Создать таблицы в MySQL
npx prisma db push

# Загрузить начальные данные
node prisma/seed.js

# Запуск в режиме разработки
npm run dev
# API: http://localhost:8000/school-api
```

### 3. Production (оба вместе)

```bash
# Сборка клиента
npm run build        # dist/ → разместить под /course-admin/

# Запуск сервера
cd server && node src/server.js
```

Nginx-конфиг:

```nginx
server {
    listen 80;

    location /school-api/ {
        proxy_pass http://localhost:8000;
    }

    location /course-admin/ {
        root /var/www/module2/dist;
        try_files $uri $uri/ /course-admin/index.html;
    }
}
```

---

## Тестирование через Postman

1. Импортировать `server/postman/EduCourse.postman_collection.json`
2. Выполнить запрос **Login** — токен сохранится автоматически
3. Использовать остальные запросы из коллекции

---

## Данные для входа

| Поле               | Значение        |
| ------------------ | --------------- |
| Email              | `admin@edu.com` |
| Пароль             | `course2025`    |
| ivan@student.com   | `Test#123`      |
| maria@student.com  | `Test#123`      |
| alexey@student.com | `Test#123`      |
misha@student.ru Test#123