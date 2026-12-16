# Express MVC Web Server (PUG, EJS, Cookies, Sessions, Passport.js & MongoDB Atlas CRUD)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок за допомогою шаблонізаторів **PUG** і **EJS**, роздачу статичних файлів (`favicon.ico`, CSS), збереження налаштувань теми оформлення користувача у **Cookies** (`cookie-parser`), сесійну автентифікацію через **Passport.js** (`passport-local` + `express-session`) та повний набір CRUD-операцій і проекцій у хмарній базі даних **MongoDB Atlas**.

---

## Основні можливості

- **Архітектура MVC:** чітке розділення відповідальності між моделями (`models`), представленнями (`views`), контролерами (`controllers`), маршрутами (`routes`) та мідлварами (`middlewares`).
- **Повна інтеграція з MongoDB Atlas (`mongoose` + нативні методи колекції):**
    - підключення до хмарного кластера MongoDB Atlas (`src/config/db.mjs`) через змінну середовища `MONGODB_URI`;
    - Mongoose-схема `Item` (`src/models/item.model.mjs`) із валідацією обов'язкових полів (`required: true`), автоматичними мітками часу (`timestamps: true`) та початковим наповненням колекції (`seedInitialItems`);
    - **розширене читання (`find` + `projection`):** фільтрація документів та вибіркове повернення або виключення полів (`?fields=title,category`, `?exclude=description`) як для HTML-сторінки (`GET /items`), так і для JSON API (`GET /items/api`);
    - **створення документів (`insertOne`, `insertMany`):** додавання одного або масиву документів із попередньою валідацією за схемою Mongoose;
    - **оновлення та заміна документів (`updateOne`, `updateMany`, `replaceOne`):** точкове оновлення полів одного документа за `ObjectId`, масове оновлення за фільтром та повна заміна документа;
    - **видалення документів (`deleteOne`, `deleteMany`):** видалення одного документа за `ObjectId` та масове видалення за обов'язковим фільтром.
- **Автентифікація через Passport.js (`passport-local`):**
    - локальна стратегія входу за **`email` та `password`** із хешуванням паролів (`bcryptjs`);
    - збереження сесії (`connect.sid`) у захищених `httpOnly` cookies (`express-session`);
    - захист маршрутів (`/protected`, `/auth/profile`, операції модифікації в `/users` і `/articles`) через мідлвар `isAuthenticated`.
- **Мульти-шаблонізація (PUG + EJS):**
    - маршрути `/items`, `/users` та `/users/:userId` рендеряться рушієм **PUG**;
    - маршрути `/articles` та `/articles/:articleId` рендеряться рушієм **EJS**.
- **Статичні файли, Cookies та обробка помилок:** роздача `favicon.ico` і CSS-стилів із `public/`, перемикання світлої/темної теми через cookies та централізована обробка помилок (`404`, `500`).

---

## Технологічний стек

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js (`^5.3.0`)
- **Database & ODM:** MongoDB Atlas, `mongoose`
- **Authentication & Sessions:** `passport`, `passport-local`, `express-session`, `bcryptjs`, `cookie-parser`, `dotenv`
- **Template Engines:** `pug`, `ejs`

---

## Структура проєкту

```text
express-site/
├── public/
│   ├── favicon.ico                    # Іконка сайту для всіх HTML-сторінок
│   └── css/
│       └── styles.css                 # Стилі світлої та темної теми (PUG + EJS)
├── src/
│   ├── config/
│   │   ├── db.mjs                     # Підключення до MongoDB Atlas через Mongoose
│   │   └── passport.mjs               # Конфігурація Passport LocalStrategy (email/password) та сесій
│   ├── models/                        # M — Шар даних
│   │   ├── item.model.mjs             # Mongoose-модель Item для колекції items у MongoDB Atlas
│   │   ├── user.model.mjs             # Колекції користувачів та облікових записів
│   │   └── article.model.mjs          # Колекція статей
│   ├── views/                         # V — Шар представлень (HTML-шаблони)
│   │   ├── items/
│   │   │   └── index.pug              # Відображення даних і проекцій із MongoDB Atlas (/items)
│   │   ├── users/
│   │   │   ├── index.pug              # Список користувачів (/users)
│   │   │   └── show.pug               # Деталі користувача (/users/:userId)
│   │   └── articles/
│   │       ├── index.ejs              # Список статей (/articles)
│   │       └── show.ejs               # Деталі статті (/articles/:articleId)
│   ├── controllers/                   # C — Бізнес-логіка запитів та операцій БД
│   │   ├── root.controller.mjs        # Обробник кореневого маршруту
│   │   ├── item.controller.mjs        # CRUD та find+projection для MongoDB Atlas (/items)
│   │   ├── auth.controller.mjs        # Реєстрація, вхід, вихід, профіль та /protected
│   │   ├── theme.controller.mjs       # Збереження теми оформлення у cookies
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка сесії Passport (req.isAuthenticated())
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка ролей користувача для статей
│   │   └── error.middleware.mjs       # Глобальна обробка помилок (404, 500)
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку
│   │   ├── item.routes.mjs            # Маршрути читання (find+projection) та CRUD для /items
│   │   ├── auth.routes.mjs            # Маршрути /auth/register, /login, /logout, /profile
│   │   ├── theme.routes.mjs           # Маршрут /theme для збереження теми в cookies
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу, Express, MongoDB Atlas, session, passport, views
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Встановлення та запуск

### Передумови

- Встановлений **Node.js** версії 18.x або новішої та **npm**.
- Акаунт у **MongoDB Atlas** ([cloud.mongodb.com](https://cloud.mongodb.com/)) з активним кластером, користувачем бази `express_site` (права `readWrite`) та дозволеним доступом у **Network Access** (`0.0.0.0/0`).

### Кроки запуску

1. Клонуйте репозиторій та перейдіть у директорію проєкту:

```bash
git clone git@github.com:alina-koman/express-site.git
cd express-site
```

2. Встановіть залежності:

```bash
npm install
```

3. Створіть файл `.env` у корені проєкту (на основі `.env.example`):

```env
PORT=3000
SESSION_SECRET=your_super_secret_session_key
COOKIE_SECURE=false
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/express_site?retryWrites=true&w=majority
```

4. Запустіть сервер:

```bash
npm start
```

Після запуску в консолі з'явиться підтвердження підключення до бази даних: `MongoDB Atlas connected successfully` та `Listening on port 3000`.

---

## Маршрути та методи роботи з MongoDB Atlas (`/items`)

Усі маршрути колекції `items` визначені у файлі `src/routes/item.routes.mjs` (підключеному в `src/routes/index.mjs` за префіксом `/items`), а їх бізнес-логіка та звернення до колекції реалізовані у `src/controllers/item.controller.mjs` із використанням моделі `Item` із `src/models/item.model.mjs`.

| Операція | HTTP-метод та маршрут | Метод MongoDB | Де реалізовано | Призначення | Коди відповідей |
|---|---|---|---|---|---|
| Читання (HTML) | `GET /items` | `Item.collection.find(filter, { projection })` | `src/routes/item.routes.mjs` → `getItems` (`src/controllers/item.controller.mjs`) | Рендерить PUG-сторінку `views/items/index.pug` зі списком документів; підтримує фільтрацію (`?category=...`) та проекцію (`?fields=title,category`). | `200 OK`, `500` |
| Читання + Проекція (JSON) | `GET /items/api` | `Item.collection.find(filter, { projection })` | `src/routes/item.routes.mjs` → `findItems` (`src/controllers/item.controller.mjs`) | Повертає JSON із відфільтрованими документами та застосованою проекцією полів (`?fields=...` або `?exclude=...`). | `200 OK`, `500` |
| Створення одного | `POST /items/api/one` | `Item.collection.insertOne(payload)` | `src/routes/item.routes.mjs` → `insertOneItem` (`src/controllers/item.controller.mjs`) | Валідує документ за схемою `Item` (`doc.validate()`) та вставляє один запис у колекцію `items`. | `201 Created`, `400 Bad Request` |
| Створення багатьох | `POST /items/api/many` | `Item.collection.insertMany(validatedDocs)` | `src/routes/item.routes.mjs` → `insertManyItems` (`src/controllers/item.controller.mjs`) | Валідує кожен об'єкт масиву та додає кілька документів однією операцією `insertMany`. | `201 Created`, `400 Bad Request` |
| Оновлення одного | `PATCH /items/api/one/:id` | `Item.collection.updateOne({ _id }, { $set })` | `src/routes/item.routes.mjs` → `updateOneItem` (`src/controllers/item.controller.mjs`) | Частково оновлює вказані поля одного документа за його `ObjectId` та оновлює `updatedAt`. | `200 OK`, `400`, `404 Not Found` |
| Оновлення багатьох | `PATCH /items/api/many` | `Item.collection.updateMany(filter, { $set })` | `src/routes/item.routes.mjs` → `updateManyItems` (`src/controllers/item.controller.mjs`) | Масово оновлює всі документи, що відповідають переданому об'єкту `filter`. | `200 OK`, `400 Bad Request` |
| Заміна одного | `PUT /items/api/one/:id` | `Item.collection.replaceOne({ _id }, replacement)` | `src/routes/item.routes.mjs` → `replaceOneItem` (`src/controllers/item.controller.mjs`) | Валідує новий об'єкт за схемою `Item` та повністю замінює існуючий документ за `ObjectId`. | `200 OK`, `400`, `404 Not Found` |
| Видалення одного | `DELETE /items/api/one/:id` | `Item.collection.deleteOne({ _id })` | `src/routes/item.routes.mjs` → `deleteOneItem` (`src/controllers/item.controller.mjs`) | Видаляє один документ із колекції за його `ObjectId`. | `200 OK`, `400`, `404 Not Found` |
| Видалення багатьох | `DELETE /items/api/many` | `Item.collection.deleteMany(filter)` | `src/routes/item.routes.mjs` → `deleteManyItems` (`src/controllers/item.controller.mjs`) | Видаляє всі документи, що відповідають непорожньому фільтру `filter`. | `200 OK`, `400 Bad Request` |

---

## Приклади запитів та очікуваних відповідей

### 1. Розширене читання з проекцією (`find` + `projection`)

Повертає лише поля `title` та `category` (автоматично виключаючи `_id`, `description`, `createdAt`, `updatedAt`):

**Запит:**

```bash
curl -i "http://localhost:3000/items/api?fields=title,category"
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "count": 3,
  "filter": {},
  "projection": {
    "title": 1,
    "category": 1,
    "_id": 0
  },
  "items": [
    { "title": "Node.js & Express MVC", "category": "Backend" },
    { "title": "Passport.js Authentication", "category": "Security" },
    { "title": "MongoDB Atlas Cloud", "category": "Database" }
  ]
}
```

### 2. Створення одного документа (`insertOne`)

**Запит:**

```bash
curl -i -X POST http://localhost:3000/items/api/one \
  -H "Content-Type: application/json" \
  -d '{"title": "Docker Compose", "description": "Оркестрація контейнерів", "category": "DevOps"}'
```

**Очікувана відповідь (`201 Created`):**

```json
{
  "acknowledged": true,
  "insertedId": "6b229700d6cf9bec071b1bb7",
  "item": {
    "_id": "6b229700d6cf9bec071b1bb7",
    "title": "Docker Compose",
    "description": "Оркестрація контейнерів",
    "category": "DevOps",
    "createdAt": "2026-12-16T13:49:52.000Z",
    "updatedAt": "2026-12-16T13:49:52.000Z"
  }
}
```

### 3. Створення багатьох документів (`insertMany`)

**Запит:**

```bash
curl -i -X POST http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '[
    {"title": "Redis", "description": "Кеш", "category": "DevOps"},
    {"title": "Nginx", "description": "Проксі", "category": "DevOps"}
  ]'
```

**Очікувана відповідь (`201 Created`):**

```json
{
  "acknowledged": true,
  "insertedCount": 2,
  "insertedIds": {
    "0": "6b22978ed6cf9bec071b1bb8",
    "1": "6b22978ed6cf9bec071b1bb9"
  }
}
```

### 4. Оновлення одного документа (`updateOne`)

**Запит:**

```bash
curl -i -X PATCH http://localhost:3000/items/api/one/6b229700d6cf9bec071b1bb7 \
  -H "Content-Type: application/json" \
  -d '{"category": "Cloud & DevOps"}'
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1
}
```

### 5. Оновлення багатьох документів (`updateMany`)

**Запит:**

```bash
curl -i -X PATCH http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "DevOps"}, "update": {"category": "Infrastructure"}}'
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "acknowledged": true,
  "matchedCount": 2,
  "modifiedCount": 2
}
```

### 6. Повна заміна одного документа (`replaceOne`)

**Запит:**

```bash
curl -i -X PUT http://localhost:3000/items/api/one/6b229700d6cf9bec071b1bb7 \
  -H "Content-Type: application/json" \
  -d '{"title": "Kubernetes", "description": "Оркестрація кластерів", "category": "Infrastructure"}'
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1,
  "item": {
    "_id": "6b229700d6cf9bec071b1bb7",
    "title": "Kubernetes",
    "description": "Оркестрація кластерів",
    "category": "Infrastructure",
    "createdAt": "2026-12-16T13:51:18.940Z",
    "updatedAt": "2026-12-16T13:51:18.940Z"
  }
}
```

### 7. Видалення одного документа (`deleteOne`)

**Запит:**

```bash
curl -i -X DELETE http://localhost:3000/items/api/one/6b229700d6cf9bec071b1bb7
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "acknowledged": true,
  "deletedCount": 1
}
```

### 8. Видалення багатьох документів (`deleteMany`)

**Запит:**

```bash
curl -i -X DELETE http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "Infrastructure"}}'
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "acknowledged": true,
  "deletedCount": 2
}
```

---

## Інші маршрути сервера (Авторизація, Тема, PUG та EJS)

| Група маршрутів | Ендпоінти | Опис |
|---|---|---|
| Загальні та тема | `GET /`, `GET /protected`, `GET /theme`, `POST /theme` | Кореневий маршрут із логуванням, захищений маршрут (`isAuthenticated`) та збереження теми (`light`/`dark`) у cookies. |
| Автентифікація (`/auth`) | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/profile` | Реєстрація, вхід за `email`/`password` через Passport LocalStrategy, завершення сесії та перегляд профілю. |
| Користувачі (`/users`) | `GET /users`, `GET /users/:userId`, `POST /users`, `PUT /users/:userId`, `DELETE /users/:userId` | Рендеринг PUG-шаблонів та захищені операції CRUD для користувачів. |
| Статті (`/articles`) | `GET /articles`, `GET /articles/:articleId`, `POST /articles`, `PUT /articles/:articleId`, `DELETE /articles/:articleId` | Рендеринг EJS-шаблонів та захищені операції CRUD з перевіркою ролі (`admin` / `editor`). |