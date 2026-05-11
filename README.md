# Online Library

Online Library — це сучасний веб-застосунок цифрової бібліотеки, розроблений з використанням React, Node.js, PostgreSQL та Open Library API. Проєкт дозволяє шукати книги, переглядати їх детальну інформацію, працювати з категоріями, рейтингами та рекомендаціями.

---

# Основні можливості

* Пошук книг через Open Library API
* Категорії та фільтрація
* Сортування результатів
* Trending books
* Детальна інформація про книги
* Система рейтингів та відгуків
* JWT авторизація
* Redis кешування
* Swagger API документація
* Responsive UI

---

# Технології

## Frontend

* React
* Vite
* TailwindCSS
* Axios
* React Router

## Backend

* Node.js
* Express.js
* Prisma ORM
* PostgreSQL
* Redis
* JWT

## External API

* Open Library API

---

# Структура проєкту

```text
online-library-main/
├── frontend/
├── backend/
├── README.md
└── package.json
```

---

# Встановлення

## 1. Клонування репозиторію

```bash
git clone <repository-url>
cd online-library-main
```

---

## 2. Встановлення залежностей

### Root

```bash
npm install
```

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

---

# Налаштування Environment Variables

## Backend `.env`

Створіть файл:

```bash
backend/.env
```

Вставте:

```env
PORT=5000

DATABASE_URL=your_database_url

JWT_SECRET=your_jwt_secret

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

---

## Frontend `.env`

Створіть файл:

```bash
frontend/.env
```

Вставте:

```env
VITE_API_URL=http://localhost:5000/api
```

---

# Запуск проєкту

## Backend

У корені проєкту:

```bash
npm run backend
```

Backend буде доступний за адресою:

```text
http://localhost:5000
```

---

## Frontend

У корені проєкту:

```bash
npm run frontend
```

Frontend буде доступний за адресою:

```text
http://localhost:5173
```

---

# Swagger API Documentation

```text
http://localhost:5000/api-docs
```

---

# Redis Cache

Redis використовується для:

* кешування пошуку книг
* кешування trending books
* кешування рейтингів
* кешування деталей книг

---

# Основні API endpoints

## Книги

```text
GET /api/books
GET /api/books/:id
GET /api/books/trending
```

## Категорії

```text
GET /api/categories
```

## Авторизація

```text
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
```

---

# Git Commit та Push

## Перевірка змін

```bash
git status
```

## Додавання файлів

```bash
git add .
```

## Commit

```bash
git commit -m "Add Redis caching and update README"
```

## Push

```bash
git push
```

---

# Важливо

Не коміть:

* `.env`
* `node_modules`
* `.vite`
* `dist`

---

# Автор

Online Library Project

