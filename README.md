# Express MVC Web Server (PUG, EJS, Cookies, Sessions, Passport.js & MongoDB Atlas Cursors / Aggregation)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок шаблонізаторами **PUG** і **EJS**, роздачу статичних файлів (`favicon.ico`, CSS), збереження налаштувань теми оформлення користувача у **Cookies** (`cookie-parser`), сесійну автентифікацію через **Passport.js** (`passport-local` + `express-session`), повний набір CRUD-операцій і проєкцій у **MongoDB Atlas**, а також **оптимізоване потокове читання через курсори** та **серверну аналітику через агрегаційні пайплайни**.

---

## Основні можливості

- **Оптимізована робота з великими даними через курсори MongoDB (`GET /items/api/cursor`):**
  - замість завантаження всієї колекції в оперативну пам'ять сервера за допомогою `.toArray()`, маршрут використовує курсор `Item.collection.find(...).batchSize(batchSize)` та асинхронну ітерацію (`for await...of`);
  - документи зчитуються з MongoDB Atlas невеликими порціями (батчами) і одразу передаються клієнту у форматі потокового **NDJSON** (`application/x-ndjson`, `Transfer-Encoding: chunked`);
  - якщо клієнт обриває з'єднання до завершення потоку, обробник `req.on('close')` та блок `finally` автоматично закривають курсор (`cursor.close()`), запобігаючи витоку пам'яті та відкритих сесій у кластері.
- **Аналітика даних через агрегаційний запит (`GET /items/api/stats`):**
  - використовує `Item.collection.aggregate(pipeline)` із паралельними гілками (`$facet`) для збору статистики на стороні сервера MongoDB Atlas без передачі всіх документів у Node.js;
  - обчислює загальну кількість документів (`$sum`), кількість і список унікальних категорій (`$addToSet`, `$size`), середню та сумарну довжину заголовків і описів (`$avg`, `$strLenCP`, `$round`), часові межі створення записів (`$min`, `$max`) та розподіл показників за кожною категорією (`$group` + `$sort`).
- **Повний CRUD та проєкції в MongoDB Atlas (`/items`):**
  - підключення до хмарного кластера MongoDB Atlas (`src/config/db.mjs`) через змінну середовища `MONGODB_URI`;
  - Mongoose-схема `Item` (`src/models/item.model.mjs`) із валідацією обов'язкових полів, очищенням пробілів (`trim`), автоматичними мітками часу (`timestamps: true`) та ідемпотентним початковим наповненням колекції (`seedInitialItems`);
  - операції `find` (з фільтрацією та проєкціями `?fields=...` / `?exclude=...`), `insertOne`, `insertMany`, `updateOne`, `updateMany` (зі строгою валідацією дозволених полів фільтра), `replaceOne`, `deleteOne` та `deleteMany`.
- **Автентифікація через Passport.js (`passport-local`) та мульти-шаблонізація (PUG + EJS):**
  - локальна стратегія входу за `email` та `password` (`bcryptjs`), сесії у `httpOnly` cookies (`express-session`), захист маршрутів (`isAuthenticated`) та перевірка ролей (`admin`, `editor`, `user`);
  - серверний рендеринг `/items` і `/users` через **PUG**, а `/articles` — через **EJS** (облікові записи користувачів і статті зберігаються в оперативній пам'яті `Map`, тоді як колекція `items` зберігається постійно в **MongoDB Atlas**).

---

## Технологічний стек

- **Runtime:** Node.js (`>= 20.19.0`, ES Modules)
- **Framework:** Express.js (`^5.3.0`)
- **Database & ODM:** MongoDB Atlas, `mongoose` (`^9.x`)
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
│   │   ├── item.model.mjs             # Mongoose-модель Item для постійного зберігання у MongoDB Atlas
│   │   ├── user.model.mjs             # In-memory сховище користувачів та облікових записів
│   │   └── article.model.mjs          # In-memory сховище статей
│   ├── views/                         # V — Шар представлень (HTML-шаблони)
│   │   ├── items/
│   │   │   └── index.pug              # Відображення даних і проєкцій із MongoDB Atlas (/items)
│   │   ├── users/
│   │   │   ├── index.pug              # Список користувачів (/users)
│   │   │   └── show.pug               # Деталі користувача (/users/:userId)
│   │   └── articles/
│   │       ├── index.ejs              # Список статей (/articles)
│   │       └── show.ejs               # Деталі статті (/articles/:articleId)
│   ├── controllers/                   # C — Бізнес-логіка запитів та операцій БД
│   │   ├── root.controller.mjs        # Обробник кореневого маршруту
│   │   ├── item.controller.mjs        # CRUD, проєкції, курсор (NDJSON stream) та агрегація MongoDB
│   │   ├── auth.controller.mjs        # Реєстрація, вхід, вихід, профіль та /protected
│   │   ├── theme.controller.mjs       # Збереження теми оформлення у cookies
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка сесії Passport (req.isAuthenticated())
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка ролей користувача для статей
│   │   └── error.middleware.mjs       # Обробка помилок JSON (400), 404 та 500
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку
│   │   ├── item.routes.mjs            # Маршрути /items (CRUD, проєкції, /api/cursor, /api/stats)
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

- Встановлений **Node.js** версії 20.19.0 або новішої та **npm** (вимога драйвера `mongoose` 9.x).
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

> Для локальної розробки через `http://localhost:3000` обов'язково встановіть `COOKIE_SECURE=false`, щоб браузер зберігав сесійні cookies без HTTPS.

4. Запустіть сервер:

```bash
npm start
```

Після запуску в консолі з'явиться підтвердження підключення до бази даних: `MongoDB Atlas connected successfully` та `Listening on port 3000`.

---

## Оптимізація роботи з великими даними: Курсори та Агрегація

### 1. Потокове читання через курсор (`GET /items/api/cursor`)

**Де реалізовано:** `src/routes/item.routes.mjs` → `streamItemsWithCursor` у `src/controllers/item.controller.mjs`.

**Технічна логіка та переваги:**

Замість класичного `.find().toArray()`, який накопичує всі документи колекції в єдиному масиві в оперативній пам'яті Node.js (що створює ризик Out Of Memory на великих колекціях та збільшує затримку до першого байта відповіді), метод створює курсор MongoDB:

```javascript
cursor = Item.collection
  .find(filter, { projection })
  .sort({ createdAt: -1 })
  .batchSize(batchSize);
```

- Перебір документів виконується через асинхронний генератор `for await (const doc of cursor)`. Драйвер MongoDB підвантажує документи порціями по `batchSize` записів (за замовчуванням `100`, налаштовується через query-параметр `?batchSize=1..1000`), а сервер одразу відправляє кожен документ у потік відповіді (`res.write(JSON.stringify(doc) + '\n')`) у форматі **NDJSON** (`Content-Type: application/x-ndjson`, `Transfer-Encoding: chunked`).
- Підтримується комбінування з фільтрацією (`?category=...`) та проєкціями (`?fields=...`, `?exclude=...`), що додатково зменшує мережевий трафік між MongoDB Atlas і сервером Express.
- Життєвий цикл курсора контролюється через `req.on('close')` та блок `finally` із викликом `cursor.close()`, щоб звільняти ресурси БД навіть при передчасному розриві з'єднання клієнтом.

### 2. Статистична аналітика через агрегаційний пайплайн (`GET /items/api/stats`)

**Де реалізовано:** `src/routes/item.routes.mjs` → `getItemsStats` у `src/controllers/item.controller.mjs`.

**Технічна логіка та переваги:**

Замість вичитування всіх документів на бекенд і підрахунку метрик циклами JavaScript, обчислення виконуються безпосередньо рушієм агрегації MongoDB Atlas через `Item.collection.aggregate(pipeline)`:

- **`$match`** (опціонально): фільтрує документи за категорією (`?category=...`) ще до початку групування.
- **`$facet`**: паралельно формує два зрізи статистики за один прохід по колекції:
  - **`overview`** — загальна кількість документів (`$sum: 1`), множина та кількість унікальних категорій (`$addToSet`, `$size`), середня довжина заголовків і описів (`$avg` + `$strLenCP`, округлена до 2 знаків через `$round`), сумарна кількість символів в описах (`$sum`), а також дати найпершого (`$min`) та найновішого (`$max`) записів;
  - **`byCategory`** — групування документів за полем `category` (`$group`) із підрахунком кількості записів і середньої довжини полів у розрізі кожної категорії та сортуванням за спаданням кількості (`$sort: { count: -1, category: 1 }`).

---

## Повний перелік маршрутів MongoDB Atlas (`/items`)

| Операція | HTTP-метод та маршрут | Метод MongoDB | Де реалізовано | Коди відповідей |
| :--- | :--- | :--- | :--- | :--- |
| Читання (HTML) | `GET /items` | `Item.collection.find(filter, { projection })` | `getItems` (`item.controller.mjs`) | `200 OK`, `500` |
| Читання + Проєкція (JSON) | `GET /items/api` | `Item.collection.find(filter, { projection })` | `findItems` (`item.controller.mjs`) | `200 OK`, `500` |
| Потоковий курсор (NDJSON) | `GET /items/api/cursor` | `Item.collection.find(...).batchSize(n)` + `for await` | `streamItemsWithCursor` (`item.controller.mjs`) | `200 OK`, `500` |
| Статистика (Агрегація) | `GET /items/api/stats` | `Item.collection.aggregate([...])` | `getItemsStats` (`item.controller.mjs`) | `200 OK`, `500` |
| Створення одного | `POST /items/api/one` | `Item.collection.insertOne(payload)` | `insertOneItem` (`item.controller.mjs`) | `201 Created`, `400` |
| Створення багатьох | `POST /items/api/many` | `Item.collection.insertMany(validatedDocs)` | `insertManyItems` (`item.controller.mjs`) | `201 Created`, `400` |
| Оновлення одного | `PATCH /items/api/one/:id` | `Item.collection.updateOne({ _id }, { $set })` | `updateOneItem` (`item.controller.mjs`) | `200 OK`, `400`, `404` |
| Оновлення багатьох | `PATCH /items/api/many` | `Item.collection.updateMany(filter, { $set })` | `updateManyItems` (`item.controller.mjs`) | `200 OK`, `400` |
| Заміна одного | `PUT /items/api/one/:id` | `Item.collection.replaceOne({ _id }, replacement)` | `replaceOneItem` (`item.controller.mjs`) | `200 OK`, `400`, `404` |
| Видалення одного | `DELETE /items/api/one/:id` | `Item.collection.deleteOne({ _id })` | `deleteOneItem` (`item.controller.mjs`) | `200 OK`, `400`, `404` |
| Видалення багатьох | `DELETE /items/api/many` | `Item.collection.deleteMany(filter)` | `deleteManyItems` (`item.controller.mjs`) | `200 OK`, `400` |

---

## Інструкції з тестування та приклади запитів

### 1. Тестування потокового курсора (`GET /items/api/cursor`)

Запит зчитує документи порціями по 2 записи (`batchSize=2`), застосовує проєкцію (`fields=title,category`) та повертає потік NDJSON (кожен документ — окремий JSON-рядок).

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/cursor?fields=title,category&batchSize=2"
```

**Очікувана відповідь (`200 OK`):**

```http
HTTP/1.1 200 OK
Content-Type: application/x-ndjson; charset=utf-8
X-Cursor-Batch-Size: 2
Transfer-Encoding: chunked

{"title":"Passport.js Authentication","category":"Security"}
{"title":"Node.js & Express MVC","category":"Backend"}
{"title":"MongoDB Atlas Cloud","category":"Database"}
```

### 2. Тестування агрегаційного запиту (`GET /items/api/stats`)

**Варіант А: Загальна статистика по всій колекції `items`**

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/stats"
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "filter": {},
  "overview": {
    "totalItems": 3,
    "uniqueCategoriesCount": 3,
    "uniqueCategories": ["Security", "Backend", "Database"],
    "avgTitleLength": 22.33,
    "avgDescriptionLength": 76.67,
    "totalDescriptionChars": 230,
    "oldestCreatedAt": "2026-12-16T11:50:11.589Z",
    "newestCreatedAt": "2026-12-16T11:50:11.589Z"
  },
  "byCategory": [
    { "category": "Backend", "count": 1, "avgTitleLength": 21, "avgDescriptionLength": 80 },
    { "category": "Database", "count": 1, "avgTitleLength": 19, "avgDescriptionLength": 72 },
    { "category": "Security", "count": 1, "avgTitleLength": 27, "avgDescriptionLength": 78 }
  ]
}
```

**Варіант Б: Статистика з етапом `$match` за конкретною категорією**

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/stats?category=Backend"
```

**Очікувана відповідь (`200 OK`):**

```json
{
  "filter": { "category": "Backend" },
  "overview": {
    "totalItems": 1,
    "totalDescriptionChars": 80,
    "oldestCreatedAt": "2026-12-16T11:50:11.589Z",
    "newestCreatedAt": "2026-12-16T11:50:11.589Z",
    "uniqueCategoriesCount": 1,
    "uniqueCategories": ["Backend"],
    "avgTitleLength": 21,
    "avgDescriptionLength": 80
  },
  "byCategory": [
    {
      "count": 1,
      "category": "Backend",
      "avgTitleLength": 21,
      "avgDescriptionLength": 80
    }
  ]
}
```

### 3. Тестування CRUD та проєкцій (`/items/api`)

```bash
# Читання з проєкцією (виключення полів)
curl -i "http://localhost:3000/items/api?exclude=_id,description"

# Створення одного документа (insertOne)
curl -i -X POST http://localhost:3000/items/api/one \
  -H "Content-Type: application/json" \
  -d '{"title": "Docker Compose", "description": "Оркестрація контейнерів", "category": "DevOps"}'

# Створення кількох документів (insertMany)
curl -i -X POST http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '[{"title": "Redis", "description": "Кеш", "category": "DevOps"}, {"title": "Nginx", "description": "Проксі", "category": "DevOps"}]'

# Масове оновлення за валідованим фільтром (updateMany)
curl -i -X PATCH http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "DevOps"}, "update": {"category": "Infrastructure"}}'

# Масове видалення за валідованим фільтром (deleteMany)
curl -i -X DELETE http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "Infrastructure"}}'
```