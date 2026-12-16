# Express MVC Web Server (Passport.js, Sessions & MongoDB Atlas)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт інтегрує хмарну базу даних **MongoDB Atlas** через **Mongoose ODM**, сесійну автентифікацію через **Passport.js** (`passport-local`) зі зберіганням стану в **`express-session`**, а також серверний рендеринг HTML-сторінок за допомогою шаблонізаторів **PUG** та **EJS**.

---

## Зміст

- [Основні можливості](#основні-можливості)
- [Технологічний стек](#технологічний-стек)
- [Структура проєкту](#структура-проєкту)
- [Встановлення та налаштування](#встановлення-та-налаштування)
- [Довідник маршрутів](#довідник-маршрутів)

---

## Основні можливості

- **Інтеграція з MongoDB Atlas (Mongoose ODM):**
    - асинхронне підключення до хмарного кластера MongoDB Atlas при старті сервера (`src/config/db.mjs`);
    - визначення схеми даних `Item` із валідацією полів та автоматичними мітками часу (`timestamps: true`) у `src/models/item.model.mjs`;
    - автоматичне початкове заповнення (seeding) колекції `items` тестовими документами при першому запуску, якщо колекція порожня;
    - читання документів із MongoDB Atlas та рендеринг їх на сторінці сервера за маршрутом **`GET /items`**.
- **Автентифікація через Passport.js (`passport-local`) та сесії (`express-session`):**
    - локальна стратегія входу за **`email` та `password`**;
    - хешування та перевірка паролів за допомогою `bcryptjs`;
    - серіалізація та десеріалізація користувачів у сесії (`passport.serializeUser` / `passport.deserializeUser`);
    - збереження ідентифікатора сесії (`connect.sid`) у захищених cookies із налаштуваннями `httpOnly: true`, `secure` та `sameSite: 'lax'`;
    - захист маршрутів **`/protected`**, `/auth/profile` та операцій модифікації даних у `/users` і `/articles` за допомогою мідлвара `isAuthenticated` (`req.isAuthenticated()`).
- **Мульти-шаблонізація (PUG + EJS):**
    - маршрути `/items`, `/users` та `/users/:userId` рендеряться рушієм **PUG**;
    - маршрути `/articles` та `/articles/:articleId` рендеряться рушієм **EJS**.
- **Статичні файли та Cookies (`cookie-parser`):** роздача `favicon.ico` і CSS-стилів із директорії `public/`, а також збереження вибраної теми оформлення (`light` / `dark`) у cookie на 30 днів із захистом від Open Redirect.
- **Глобальна обробка помилок:** перехоплення неіснуючих маршрутів (`404 Not Found`) та внутрішніх збоїв сервера (`500 Internal Server Error`).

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
│   │   ├── item.model.mjs             # Mongoose-схема Item та початкове наповнення MongoDB Atlas
│   │   ├── user.model.mjs             # Колекції користувачів та облікових записів (Map)
│   │   └── article.model.mjs          # Колекція статей (Map)
│   ├── views/                         # V — Шар представлень (HTML-шаблони)
│   │   ├── items/
│   │   │   └── index.pug              # Відображення даних із MongoDB Atlas (/items)
│   │   ├── users/
│   │   │   ├── index.pug              # Список користувачів (/users)
│   │   │   └── show.pug               # Деталі користувача (/users/:userId)
│   │   └── articles/
│   │       ├── index.ejs              # Список статей (/articles)
│   │       └── show.ejs               # Деталі статті (/articles/:articleId)
│   ├── controllers/                   # C — Бізнес-логіка запитів та рендерингу
│   │   ├── root.controller.mjs        # Обробник кореневого маршруту
│   │   ├── auth.controller.mjs        # Реєстрація, вхід, вихід, профіль та /protected
│   │   ├── theme.controller.mjs       # Збереження теми оформлення у cookies
│   │   ├── item.controller.mjs        # Читання даних із MongoDB Atlas та рендеринг PUG (/items)
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка сесії Passport (req.isAuthenticated())
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка ролей користувача для статей
│   │   └── error.middleware.mjs       # Глобальна обробка помилок (404, 500)
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку (включно з /protected та /items)
│   │   ├── auth.routes.mjs            # Маршрути /auth/register, /login, /logout, /profile
│   │   ├── theme.routes.mjs           # Маршрут /theme для збереження теми в cookies
│   │   ├── item.routes.mjs            # Маршрут /items для відображення документів із MongoDB
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу: Express, static, session, passport, MongoDB, views
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Встановлення та налаштування

### Передумови

- Встановлений **Node.js** версії **18.x** або новішої та **npm**.
- Акаунт у хмарному сервісі **MongoDB Atlas** ([cloud.mongodb.com](https://cloud.mongodb.com/)).

### Налаштування MongoDB Atlas

1. Створіть безкоштовний кластер (**M0 Free**) у MongoDB Atlas.
2. У розділі **Security → Database Access** створіть користувача бази даних (наприклад, `express_site_user`) із правами `readWrite` для бази даних `express_site` та збережіть пароль.
3. У розділі **Security → Network Access** додайте IP-адресу `0.0.0.0/0` (**Allow Access from Anywhere**), щоб сервер міг підключатися до кластера з будь-якого середовища.
4. У розділі **Database → Connect → Drivers** скопіюйте рядок підключення (Connection String) і вкажіть у ньому назву бази даних `express_site`:

```text
mongodb+srv://<db_username>:<db_password>@<cluster-url>/express_site?retryWrites=true&w=majority
```

### Локальний запуск проєкту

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
   MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster-url>/express_site?retryWrites=true&w=majority
   ```

   > **Примітка:** у продакшен-середовищі (`NODE_ENV=production` або `COOKIE_SECURE=true`) сесійний cookie автоматично отримує прапорець `secure: true` для передачі через HTTPS. Для локальної розробки на `http://localhost:3000` встановіть `COOKIE_SECURE=false`.

4. Запустіть сервер.

   Стандартний запуск:

   ```bash
   npm start
   ```

   Запуск у режимі розробки (з автоматичним перезапуском при зміні файлів):

   ```bash
   npm run dev
   ```

Після запуску в консолі з'явиться підтвердження підключення (`MongoDB Atlas connected successfully`), база даних `express_site` та колекція `items` автоматично ініціалізуються початковими записами, а сервер буде доступний за адресою [http://localhost:3000](http://localhost:3000).

---

## Довідник маршрутів

### 1. Робота з MongoDB Atlas (`/items`) — шаблонізатор PUG

| Метод | Маршрут | Опис | Коди відповідей |
|-------|---------|------|-----------------|
| `GET` | `/items` | Отримує список документів із колекції `items` у MongoDB Atlas (`Item.find().sort({ createdAt: -1 }).lean()`) та рендерить HTML-сторінку (`views/items/index.pug`) з урахуванням теми з cookie. | `200 OK` (HTML / PUG), `500` |

### 2. Кореневий, захищений маршрут та тема оформлення

| Метод | Маршрут | Мідлвари | Тіло / Параметри | Коди відповідей | Опис |
|-------|---------|----------|------------------|-----------------|------|
| `GET` | `/` | `loggerMiddleware` | — | `200 OK` | Повертає текстове привітання та логує запит. |
| `GET` | `/protected` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `200 OK`, `401` | Захищений маршрут, доступний лише користувачам з активною сесією Passport. |
| `POST` | `/theme` | — | Body: `{"theme": "dark"}` або `{"theme": "light"}` | `200 OK`, `400` | Зберігає обрану тему в cookie `theme` на 30 днів. |
| `GET` | `/theme?theme=dark&redirect=/items` | — | Query: `theme`, `redirect` | `302 Redirect`, `400` | Перемикає тему з браузера та повертає користувача на поточну сторінку (`/users`, `/articles`, `/items` або `/`). |

### 3. Авторизація через Passport (`/auth`)

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|-------|---------|----------|---------------|-----------------|------|
| `POST` | `/auth/register` | — | Body: `{"email": "alina@example.com", "password": "secret123"}` | `201 Created`, `400`, `409` | Хешує пароль (`bcryptjs`), створює обліковий запис із роллю `user` та відкриває сесію через `req.login()`. |
| `POST` | `/auth/login` | `passport.authenticate('local')` | Body: `{"email": "alina@example.com", "password": "secret123"}` | `200 OK`, `400`, `401` | Перевіряє облікові дані локальною стратегією Passport (email + password) і зберігає сесію в httpOnly cookie `connect.sid`. |
| `POST` | `/auth/logout` | — | Cookie: `connect.sid=<id>` | `200 OK` | Завершує сесію Passport (`req.logout()`), знищує сесію в сховищі та очищує cookie `connect.sid`. |
| `GET` | `/auth/profile` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `200 OK`, `401` | Повертає email та роль поточного автентифікованого користувача із сесії. |

### 4. Користувачі (`/users`) — шаблонізатор PUG

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|-------|---------|----------|---------------|-----------------|------|
| `GET` | `/users` | — | — | `200 OK` (HTML / PUG) | Рендерить HTML-сторінку зі списком користувачів (`views/users/index.pug`). |
| `GET` | `/users/:userId` | — | — | `200 OK` (HTML / PUG), `404` | Рендерить HTML-сторінку профілю користувача (`views/users/show.pug`). |
| `POST` | `/users` | `isAuthenticated`, `validationMiddleware` | Cookie: `connect.sid=<id>`<br>Body: `{"name": "Alice"}` | `201 Created`, `400`, `401` | Створює нового користувача. |
| `PUT` | `/users/:userId` | `isAuthenticated`, `validationMiddleware` | Cookie: `connect.sid=<id>`<br>Body: `{"name": "Bob"}` | `200 OK`, `400`, `401`, `404` | Оновлює ім'я користувача за ID. |
| `DELETE` | `/users/:userId` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `204 No Content`, `401`, `404` | Видаляє користувача за ID. |

### 5. Статті (`/articles`) — шаблонізатор EJS

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|-------|---------|----------|---------------|-----------------|------|
| `GET` | `/articles` | — | — | `200 OK` (HTML / EJS) | Рендерить HTML-сторінку зі списком статей (`views/articles/index.ejs`). |
| `GET` | `/articles/:articleId` | — | — | `200 OK` (HTML / EJS), `404` | Рендерить HTML-сторінку деталей статті (`views/articles/show.ejs`). |
| `POST` | `/articles` | `isAuthenticated`, `checkArticlePermissions`, `validateArticleData` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`)<br>Body: `{"title": "MongoDB Atlas"}` | `201 Created`, `400`, `401`, `403` | Створює нову статтю. |
| `PUT` | `/articles/:articleId` | `isAuthenticated`, `checkArticlePermissions`, `validateArticleData` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`)<br>Body: `{"title": "Updated"}` | `200 OK`, `400`, `401`, `403`, `404` | Оновлює заголовок статті за ID. |
| `DELETE` | `/articles/:articleId` | `isAuthenticated`, `checkArticlePermissions` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`) | `204 No Content`, `401`, `403`, `404` | Видаляє статтю за ID. |