# Express MVC Web Server (PUG, EJS, Cookies, Sessions, Passport.js & MongoDB Atlas Cursors / Aggregation)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок шаблонізаторами **PUG** і **EJS**, роздачу статичних файлів (`favicon.ico`, CSS), збереження налаштувань теми оформлення користувача у **Cookies** (`cookie-parser`), сесійну автентифікацію через **Passport.js** (`passport-local` + `express-session`) із рольовим доступом, повний набір CRUD-операцій і проєкцій у **MongoDB Atlas**, а також **оптимізоване потокове читання через курсори з підтримкою backpressure** та **серверну аналітику через агрегаційні пайплайни**.

---

## Основні можливості

- **Оптимізована робота з великими даними через курсори MongoDB з підтримкою backpressure (`GET /items/api/cursor`):**
    - замість завантаження всієї колекції в оперативну пам'ять сервера за допомогою `.toArray()`, маршрут створює курсор `Item.collection.find(...).batchSize(batchSize)` та перебирає документи через асинхронний ітератор (`for await...of`);
    - під час запису кожного NDJSON-рядка перевіряється повернене значення `res.write(chunk)`: якщо внутрішній буфер сокета переповнений (`false`), сервер призупиняє зчитування наступного батча з MongoDB і очікує подію `drain` (`await once(res, 'drain', { signal: abortController.signal })`), завдяки чому витрати оперативної пам'яті залишаються стабільними навіть при повільному клієнті;
    - відстежується передчасний розрив з'єднання (`res.on('close')` із перевіркою `!res.writableEnded`): за допомогою `AbortController` миттєво скасовується очікування події `drain`, зупиняється ітерація і закривається курсор (`cursor.close()`), а при помилці БД після відправки заголовків потік коректно завершується через `res.end()`.
- **Аналітика даних через агрегаційний запит (`GET /items/api/stats`):**
    - використовує `Item.collection.aggregate(pipeline)` із паралельними гілками (`$facet`) для збору статистики на стороні сервера MongoDB Atlas без передачі всіх документів у Node.js;
    - обчислює загальну кількість документів (`$sum`), кількість і список унікальних категорій (`$addToSet`, `$size`), середню та сумарну довжину заголовків і описів (`$avg`, `$strLenCP`, `$round`), часові межі створення записів (`$min`, `$max`) та розподіл показників за кожною категорією (`$group` + `$sort`), коректно обробляючи також порожню вибірку.
- **Повний CRUD, проєкції та цілісність даних у MongoDB Atlas (`/items`):**
    - підключення до хмарного кластера MongoDB Atlas (`src/config/db.mjs`) через змінну середовища `MONGODB_URI`;
    - Mongoose-схема `Item` (`src/models/item.model.mjs`) із валідацією обов'язкових полів, очищенням пробілів (`trim`), автоматичними мітками часу (`timestamps: true`) та одноразовим початковим наповненням колекції (`seedInitialItems` із маркером у мета-колекції `app_metadata`, що не відновлює видалені дані після свідомого очищення колекції);
    - операції `find` (з фільтрацією та проєкціями `?fields=...` / `?exclude=...`), `insertOne`, `insertMany`, `updateOne`, `updateMany` (зі строгою валідацією дозволених полів фільтра), `replaceOne` (зі збереженням початкової дати `createdAt`), `deleteOne` та `deleteMany`.
- **Автентифікація через Passport.js, контроль ролей та захист від XSS:**
    - локальна стратегія входу за `email` та `password` (`bcryptjs`), сесії у `httpOnly` cookies (`express-session`), захист маршрутів (`isAuthenticated`) та перевірка ролей (`admin`, `editor`, `user`);
    - контрольоване призначення привілейованих ролей (`editor`, `admin`) під час реєстрації через секретний ключ `roleSecret` (`ROLE_SECRET`);
    - усі текстові відповіді повертаються з явним заголовком `Content-Type: text/plain` або `application/json`, а формат `email` валідується без HTML-символів (`<`, `>`).
- **Мульти-шаблонізація (PUG + EJS):**
    - серверний рендеринг `/items` і `/users` через **PUG**, а `/articles` — через **EJS** (облікові записи користувачів і статті зберігаються в оперативній пам'яті `Map`, тоді як колекція `items` зберігається постійно в **MongoDB Atlas**).

---

## Технологічний стек

- **Runtime:** Node.js (`>= 20.19.0`, ES Modules)
- **Framework:** Express.js (`^5.3.0`)
- **Database & ODM:** MongoDB Atlas, `mongoose` (`^9.x`)
- **Authentication & Sessions:** `passport`, `passport-local`, `express-session`, `bcryptjs`, `cookie-parser`, `dotenv`
- **Template Engines:** `pug`, `ejs`
- **Контейнеризація:** Docker, Docker Compose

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
│   │   ├── item.model.mjs             # Mongoose-модель Item та одноразова ініціалізація у MongoDB Atlas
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
│   │   ├── item.controller.mjs        # CRUD, проєкції, курсор (NDJSON + backpressure) та агрегація
│   │   ├── auth.controller.mjs        # Реєстрація (з перевіркою roleSecret), вхід, вихід, профіль
│   │   ├── theme.controller.mjs       # Збереження теми оформлення у cookies
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка сесії Passport (req.isAuthenticated())
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка ролей користувача (editor / admin) для статей
│   │   └── error.middleware.mjs       # Обробка помилок JSON (400), 404 та 500 із перевіркою headersSent
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку
│   │   ├── item.routes.mjs            # Маршрути /items (CRUD, проєкції, /api/cursor, /api/stats)
│   │   ├── auth.routes.mjs            # Маршрути /auth/register, /login, /logout, /profile
│   │   ├── theme.routes.mjs           # Маршрут /theme для збереження теми в cookies
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу, Express, MongoDB Atlas, session, passport, views
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile                         # Образ Express-додатку
├── docker-compose.yml                 # Сервіси app та mongo
├── package.json
└── README.md

## Встановлення та запуск

### Передумови

* Встановлений **Node.js** версії `20.19.0` або новішої та **npm** (вимога драйвера `mongoose` 9.x).
* Акаунт у **MongoDB Atlas** ([cloud.mongodb.com](https://cloud.mongodb.com)) з активним кластером, користувачем бази `express_site` (права `readWrite`) та дозволеним доступом у Network Access (`0.0.0.0/0`).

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
ROLE_SECRET=super_secret_role_invite_key
COOKIE_SECURE=false
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/express_site?retryWrites=true&w=majority

```


> Для локальної розробки через `http://localhost:3000` встановіть `COOKIE_SECURE=false`, щоб браузер зберігав сесійні cookies без HTTPS.


4. Запустіть сервер:
```bash
npm start

```


Після запуску в консолі з'явиться підтвердження підключення до бази даних: `MongoDB Atlas connected successfully` та `Listening on port 3000`.

---

## Розгортання та запуск у Docker (Docker Compose)

Проєкт містить **`Dockerfile`** (на базі образу `node:lts`, робоча директорія `/app`, порт `3000`) та **`docker-compose.yml`**, який піднімає Express-додаток у зв'язці з офіційним контейнером бази даних **`mongo`**. У цьому режимі замість MongoDB Atlas використовується локальна база в контейнері, а змінні середовища зчитуються з `.env` (із безпечними резервними значеннями за замовчуванням).

### Запуск контейнерів

1. Переконайтеся, що на порті `3000` не запущено локальний екземпляр сервера, після чого виконайте у корені проєкту:
```bash
docker compose up --build

```


2. Сервіс `app` автоматично підключиться до контейнера бази даних за адресою `MONGODB_URI=mongodb://mongo:27017/express_site` (завдяки `depends_on` та спільній мережі Docker Compose).

### Тестування та перевірка hot-reload через Volumes

1. Перевірка вітального повідомлення та роботи з MongoDB:
* Відкрийте у браузері `http://localhost:3000` — відобразиться вітальна відповідь сервера.
* Відкрийте `http://localhost:3000/items` або виконайте `curl -i "http://localhost:3000/items/api"` — сервер поверне документи з MongoDB у контейнері.


2. Перевірка синхронізації коду (`volumes`):
* Відредагуйте текст відповіді у `src/controllers/root.controller.mjs` і збережіть файл (`Ctrl + S`).
* Завдяки змонтованому volume `.:/app` та прапорцю `node --watch` сервер усередині контейнера автоматично перезапуститься, і оновлений текст одразу з'явиться на `http://localhost:3000` без перебудови чи перезапуску контейнера.


3. Зупинка контейнерів:
```bash
docker compose down

```



---

## Оптимізація роботи з великими даними: Курсори та Агрегація

### 1. Потокове читання через курсор із механізмом Backpressure (`GET /items/api/cursor`)

**Де реалізовано:** `src/routes/item.routes.mjs` → `streamItemsWithCursor` у `src/controllers/item.controller.mjs`.

**Технічна логіка та переваги:**

Замість класичного `.find().toArray()`, який накопичує всі документи колекції в єдиному масиві в оперативній пам'яті Node.js (що створює ризик Out Of Memory на великих колекціях та збільшує затримку до першого байта відповіді), метод створює курсор MongoDB:

```javascript
cursor = Item.collection
  .find(filter, { projection })
  .sort({ createdAt: -1 })
  .batchSize(batchSize);

```

* Перебір документів виконується через асинхронний ітератор `for await (const doc of cursor)`. Драйвер MongoDB підвантажує документи порціями по `batchSize` записів (за замовчуванням `100`, налаштовується через query-параметр `?batchSize=1..1000`), а сервер одразу відправляє кожен документ у потік відповіді у форматі NDJSON (`Content-Type: application/x-ndjson`, `Transfer-Encoding: chunked`).
* **Керування backpressure:** під час запису кожного чанка перевіряється результат `const canContinue = res.write(chunk)`. Якщо клієнт повільно зчитує дані і буфер HTTP-відповіді переповнений (`canContinue === false`), ітерація призупиняється через `await once(res, 'drain', { signal: abortController.signal })` до звільнення буфера сокета. Це запобігає неконтрольованому зростанню пам'яті Node.js.
* **Надійне закриття ресурсів та скасування очікування:** обробник `res.on('close')` із перевіркою `!res.writableEnded` викликає `abortController.abort()` і закриває курсор (`cursor.close()`). Якщо клієнт розриває з'єднання під час очікування події `drain`, проміс миттєво переривається, запобігаючи зависанню обробника, а блок `finally` гарантовано звільняє ресурси БД. Якщо помилка БД виникає після відправки заголовків, потік коректно завершується через `res.end()`.

### 2. Статистична аналітика через агрегаційний пайплайн (`GET /items/api/stats`)

**Де реалізовано:** `src/routes/item.routes.mjs` → `getItemsStats` у `src/controllers/item.controller.mjs`.

**Технічна логіка та переваги:**

Замість вичитування всіх документів на бекенд і підрахунку метрик циклами JavaScript, обчислення виконуються безпосередньо рушієм агрегації MongoDB Atlas через `Item.collection.aggregate(pipeline)`:

* `$match` (опціонально): фільтрує документи за категорією (`?category=...`) ще до початку групування.
* `$facet`: паралельно формує два зрізи статистики за один прохід по колекції:
* `overview` — загальна кількість документів (`$sum: 1`), множина та кількість унікальних категорій (`$addToSet`, `$size`), середня та сумарна довжина заголовків і описів (`$avg` + `$strLenCP`, `$round`, `$sum`), а також дати найпершого (`$min`) та найновішого (`$max`) записів;
* `byCategory` — групування документів за полем `category` (`$group`) із підрахунком кількості записів і середньої довжини полів у розрізі кожної категорії та сортуванням за спаданням кількості (`$sort: { count: -1, category: 1 }`).



---

## Повний перелік маршрутів MongoDB Atlas (`/items`)

| Операція | HTTP-метод та маршрут | Метод MongoDB | Де реалізовано (`item.controller.mjs`) | Коди відповідей |
| --- | --- | --- | --- | --- |
| Читання (HTML) | `GET /items` | `Item.collection.find(filter, { projection })` | `getItems` | 200 OK, 500 |
| Читання + Проєкція (JSON) | `GET /items/api` | `Item.collection.find(filter, { projection })` | `findItems` | 200 OK, 500 |
| Потоковий курсор (NDJSON) | `GET /items/api/cursor` | `Item.collection.find(...).batchSize(n)` + `for await` | `streamItemsWithCursor` | 200 OK, 500 |
| Статистика (Агрегація) | `GET /items/api/stats` | `Item.collection.aggregate([...])` | `getItemsStats` | 200 OK, 500 |
| Створення одного | `POST /items/api/one` | `Item.collection.insertOne(payload)` | `insertOneItem` | 201 Created, 400 |
| Створення багатьох | `POST /items/api/many` | `Item.collection.insertMany(validatedDocs)` | `insertManyItems` | 201 Created, 400 |
| Оновлення одного | `PATCH /items/api/one/:id` | `Item.collection.updateOne({ _id }, { $set })` | `updateOneItem` | 200 OK, 400, 404 |
| Оновлення багатьох | `PATCH /items/api/many` | `Item.collection.updateMany(filter, { $set })` | `updateManyItems` | 200 OK, 400 |
| Заміна одного | `PUT /items/api/one/:id` | `Item.collection.replaceOne({ _id }, replacement)` | `replaceOneItem` | 200 OK, 400, 404 |
| Видалення одного | `DELETE /items/api/one/:id` | `Item.collection.deleteOne({ _id })` | `deleteOneItem` | 200 OK, 400, 404 |
| Видалення багатьох | `DELETE /items/api/many` | `Item.collection.deleteMany(filter)` | `deleteManyItems` | 200 OK, 400 |

---

## Інструкції з тестування та приклади запитів

### 1. Тестування потокового курсора (`GET /items/api/cursor`)

Запит зчитує документи порціями по 2 записи (`batchSize=2`), застосовує проєкцію (`fields=title,category`) та повертає потік NDJSON (кожен документ — окремий JSON-рядок).

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/cursor?fields=title,category&batchSize=2"

```

**Очікувана відповідь (200 OK):**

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

#### Варіант А: Загальна статистика по всій колекції `items`

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/stats"

```

**Очікувана відповідь (200 OK):**

```json
{
  "filter": {},
  "overview": {
    "totalItems": 3,
    "uniqueCategoriesCount": 3,
    "uniqueCategories": ["Security", "Backend", "Database"],
    "avgTitleLength": 22,
    "avgDescriptionLength": 79.67,
    "totalDescriptionChars": 239,
    "oldestCreatedAt": "2026-12-16T11:50:11.589Z",
    "newestCreatedAt": "2026-12-16T11:50:11.589Z"
  },
  "byCategory": [
    { "category": "Backend", "count": 1, "avgTitleLength": 21, "avgDescriptionLength": 89 },
    { "category": "Database", "count": 1, "avgTitleLength": 19, "avgDescriptionLength": 76 },
    { "category": "Security", "count": 1, "avgTitleLength": 26, "avgDescriptionLength": 74 }
  ]
}

```

#### Варіант Б: Статистика з етапом `$match` за конкретною категорією

**Запит:**

```bash
curl -i "http://localhost:3000/items/api/stats?category=Backend"

```

**Очікувана відповідь (200 OK):**

```json
{
  "filter": { "category": "Backend" },
  "overview": {
    "totalItems": 1,
    "totalDescriptionChars": 89,
    "oldestCreatedAt": "2026-12-16T11:50:11.589Z",
    "newestCreatedAt": "2026-12-16T11:50:11.589Z",
    "uniqueCategoriesCount": 1,
    "uniqueCategories": ["Backend"],
    "avgTitleLength": 21,
    "avgDescriptionLength": 89
  },
  "byCategory": [
    {
      "count": 1,
      "category": "Backend",
      "avgTitleLength": 21,
      "avgDescriptionLength": 89
    }
  ]
}

```

### 3. Тестування привілейованих ролей (`editor` / `admin`) та захищених маршрутів (`/articles`)

За замовчуванням `POST /auth/register` створює користувача з роллю `user`. Для створення облікового запису з роллю `editor` або `admin` необхідно передати валідний `roleSecret` (значення змінної `ROLE_SECRET` із `.env` або `docker-compose.yml`):

```bash
# 1. Реєстрація редактора (editor) із збереженням сесійної cookie у cookies.txt
curl -i -c cookies.txt -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "editor@example.com", "password": "Password123!", "role": "editor", "roleSecret": "docker_dev_role_secret_key"}'

# 2. Створення нової статті від імені авторизованого редактора (API-контракт очікує поле title)
curl -i -b cookies.txt -X POST http://localhost:3000/articles \
  -H "Content-Type: application/json" \
  -d '{"title": "MongoDB Cursors in Node.js"}'

```

### 4. Тестування CRUD та проєкцій (`/items/api`)

```bash
# Читання з проєкцією (виключення полів)
curl -i "http://localhost:3000/items/api?exclude=_id,description"

# Створення одного документа (insertOne)
curl -i -X POST http://localhost:3000/items/api/one \
  -H "Content-Type: application/json" \
  -d '{"title": "Docker Compose", "description": "Оркестрація контейнерів", "category": "DevOps"}'

# Повна заміна документа (replaceOne — зберігає початкове createdAt)
curl -i -X PUT http://localhost:3000/items/api/one/<OBJECT_ID> \
  -H "Content-Type: application/json" \
  -d '{"title": "Kubernetes", "description": "Оркестрація кластерів", "category": "Infrastructure"}'

# Масове оновлення за валідованим фільтром (updateMany)
curl -i -X PATCH http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "DevOps"}, "update": {"category": "Infrastructure"}}'

# Масове видалення за валідованим фільтром (deleteMany)
curl -i -X DELETE http://localhost:3000/items/api/many \
  -H "Content-Type: application/json" \
  -d '{"filter": {"category": "Infrastructure"}}'

```