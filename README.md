# Express MVC Web Server (PUG, EJS, Cookies, Sessions & Passport.js)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок за допомогою шаблонізаторів **PUG** і **EJS**, роздачу статичних файлів (`favicon.ico`, CSS), збереження налаштувань теми оформлення користувача у **Cookies** (`cookie-parser`) та сесійну автентифікацію через **Passport.js** (`passport-local`) зі зберіганням стану в **`express-session`**.

---

## Основні можливості

- **Архітектура MVC:** чітке розділення відповідальності між моделями (`models`), представленнями (`views`), контролерами (`controllers`), маршрутами (`routes`) та мідлварами (`middlewares`).
- **Автентифікація через Passport.js (`passport-local`):**
  - локальна стратегія входу за **`email` та `password`**;
  - безпечне хешування паролів за допомогою `bcryptjs` (`bcrypt.hash` / `bcrypt.compare`);
  - серіалізація та десеріалізація користувачів у сесії (`passport.serializeUser` / `passport.deserializeUser`);
  - маршрути реєстрації (`/auth/register`), входу (`/auth/login`), виходу (`/auth/logout`) та отримання профілю (`/auth/profile`).
- **Управління сесіями (`express-session`):** збереження ідентифікатора сесії (`connect.sid`) у захищених cookies із налаштуваннями `httpOnly: true`, `secure` та `sameSite: 'lax'` для тривалої авторизації.
- **Захищені маршрути:** перевірка валідності сесії користувача через мідлвар `isAuthenticated` (`req.isAuthenticated()`) для доступу до **`/protected`**, `/auth/profile` та операцій модифікації даних у `/users` і `/articles`.
- **Мульти-шаблонізація (PUG + EJS):**
  - маршрути `/users` та `/users/:userId` рендеряться рушієм **PUG**;
  - маршрути `/articles` та `/articles/:articleId` рендеряться рушієм **EJS**.
- **Статичні файли та Cookies (`cookie-parser`):** роздача `favicon.ico` і CSS-стилів із директорії `public/`, а також збереження вибраної теми оформлення (`light` / `dark`) у cookie на 30 днів із захистом від Open Redirect.
- **Глобальна обробка помилок:** перехоплення неіснуючих маршрутів (`404 Not Found`) та внутрішніх збоїв сервера (`500 Internal Server Error`).

---

## Технологічний стек

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js (`^5.3.0`)
- **Authentication & Sessions:** `passport`, `passport-local`, `express-session`, `bcryptjs`, `cookie-parser`, `dotenv`
- **Template Engines:** `pug`, `ejs`
- **Сховище даних:** In-memory `Map` із генерацією унікальних ідентифікаторів через `crypto.randomUUID()`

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
│   │   └── passport.mjs               # Конфігурація Passport LocalStrategy (email/password) та сесій
│   ├── models/                        # M — Шар даних (сховища Map)
│   │   ├── user.model.mjs             # Колекції користувачів та облікових записів
│   │   └── article.model.mjs          # Колекція статей
│   ├── views/                         # V — Шар представлень (HTML-шаблони)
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
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка сесії Passport (req.isAuthenticated())
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка ролей користувача для статей
│   │   └── error.middleware.mjs       # Глобальна обробка помилок (404, 500)
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку (включно з /protected)
│   │   ├── auth.routes.mjs            # Маршрути /auth/register, /login, /logout, /profile
│   │   ├── theme.routes.mjs           # Маршрут /theme для збереження теми в cookies
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу, Express, static, session, passport, views
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Встановлення та запуск

### Передумови

- Встановлений **Node.js** версії 18.x або новішої.
- Менеджер пакетів **npm**.

### Покрокова інструкція

1. **Клонуйте репозиторій та перейдіть у директорію проєкту:**

   ```bash
   git clone git@github.com:alina-koman/express-site.git
   cd express-site
   ```

2. **Встановіть залежності:**

   ```bash
   npm install
   ```

3. **Налаштуйте змінні середовища:**

   Створіть файл `.env` у корені проєкту (на основі `.env.example`):

   ```env
   PORT=3000
   SESSION_SECRET=your_super_secret_session_key
   COOKIE_SECURE=false
   ```

   > **Примітка:** У продакшен-середовищі (`NODE_ENV=production` або `COOKIE_SECURE=true`) сесійний cookie автоматично отримує прапорець `secure: true` для передачі виключно через HTTPS. Для локальної розробки на `http://localhost:3000` використовуйте `COOKIE_SECURE=false`.

4. **Запустіть сервер:**

   Стандартний запуск:

   ```bash
   npm start
   ```

   Запуск у режимі розробки (з автоматичним перезапуском при зміні файлів):

   ```bash
   npm run dev
   ```

Після запуску сервер працює на порту `3000`: [http://localhost:3000](http://localhost:3000).

---

## Архітектура мідлварів

| Мідлвар | Файл | Область дії | Призначення |
|---|---|---|---|
| `express.static` | `src/server.mjs` | Глобально (`/favicon.ico`, `/css/...`) | Роздає статичні файли з директорії `public/`. |
| `cookieParser` | `src/server.mjs` | Глобально (`app.use`) | Парсить заголовок `Cookie` та заповнює об'єкт `req.cookies`. |
| `themeMiddleware` | `src/server.mjs` | Глобально (`app.use`) | Зчитує `req.cookies.theme` (`light` або `dark`) і передає його в `res.locals.theme` для всіх шаблонів PUG та EJS. |
| `session` | `src/server.mjs` | Глобально (`app.use`) | Ініціалізує Express-сесію та зберігає ID сесії в cookie `connect.sid` із налаштуваннями `httpOnly: true` та `secure`. |
| `passport.initialize` / `passport.session` | `src/server.mjs` | Глобально (`app.use`) | Ініціалізує Passport та відновлює автентифікованого користувача в `req.user` із сесії. |
| `loggerMiddleware` | `src/middlewares/logger.middleware.mjs` | `GET /` | Виводить у консоль мітку часу (ISO), HTTP-метод та URL запиту. |
| `isAuthenticated` | `src/middlewares/auth.middleware.mjs` | `/protected`, `/auth/profile`, `POST`/`PUT`/`DELETE` на `/users` та `/articles` | Перевіряє валідність поточної сесії користувача через `req.isAuthenticated()`. За відсутності сесії повертає `401 Unauthorized`. |
| `validationMiddleware` | `src/middlewares/validation.middleware.mjs` | `POST /users`, `PUT /users/:userId` | Перевіряє, що `req.body.name` є непорожнім рядком. Інакше повертає `400 Bad Request`. |
| `checkArticlePermissions` | `src/middlewares/permissions.middleware.mjs` | `POST`/`PUT`/`DELETE` на `/articles` | Перевіряє роль автентифікованого користувача (`admin` або `editor`). Інакше повертає `403 Forbidden`. |
| `validateArticleData` | `src/middlewares/validation.middleware.mjs` | `POST /articles`, `PUT /articles/:articleId` | Перевіряє, що `req.body.title` є непорожнім рядком. Інакше повертає `400 Bad Request`. |
| `notFoundHandler` | `src/middlewares/error.middleware.mjs` | Усі невідомі маршрути | Повертає `404 Not Found` для запитів на неіснуючі URL. |
| `errorHandler` | `src/middlewares/error.middleware.mjs` | Глобально (4 аргументи) | Логує стек викликів помилки та повертає `500 Internal Server Error`. |

---

## Довідник маршрутів

### 1. Кореневий, захищений маршрут та тема оформлення

| Метод | Маршрут | Мідлвари | Тіло / Параметри | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `GET` | `/` | `loggerMiddleware` | — | `200 OK` (`Get root route`) | Повертає текстове привітання та логує запит. |
| `GET` | `/protected` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `200 OK`, `401 Unauthorized` | Захищений маршрут, доступний лише користувачам із активною сесією Passport. |
| `POST` | `/theme` | — | Body: `{"theme": "dark"}` або `{"theme": "light"}` | `200 OK`, `400` | Зберігає обрану тему у cookie `theme` на 30 днів. |
| `GET` | `/theme?theme=dark` | — | Query: `theme=dark` / `theme=light` | `302 Redirect`, `400` | Перемикає тему з браузера та перенаправляє на безпечний внутрішній маршрут. |

### 2. Авторизація через Passport (`/auth`)

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `POST` | `/auth/register` | — | Body: `{"email": "alina@example.com", "password": "secret123"}` | `201 Created`, `400`, `409 Conflict` | Хешує пароль (`bcryptjs`), створює обліковий запис із роллю `user` та відкриває сесію через `req.login()`. |
| `POST` | `/auth/login` | `passport.authenticate('local')` | Body: `{"email": "alina@example.com", "password": "secret123"}` | `200 OK`, `400`, `401 Unauthorized` | Перевіряє облікові дані локальною стратегією Passport (`email` + `password`) і зберігає сесію у `httpOnly` cookie `connect.sid`. |
| `POST` | `/auth/logout` | — | Cookie: `connect.sid=<id>` | `200 OK` | Завершує сесію Passport (`req.logout()`), знищує сесію в сховищі та очищує cookie `connect.sid`. |
| `GET` | `/auth/profile` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `200 OK`, `401 Unauthorized` | Повертає `email` та роль поточного автентифікованого користувача із сесії. |

### 3. Користувачі (`/users`) — Шаблонізатор PUG

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `GET` | `/users` | — | — | `200 OK` (HTML / PUG) | Рендерить HTML-сторінку зі списком користувачів (`views/users/index.pug`) з урахуванням теми з cookie та `favicon.ico`. |
| `GET` | `/users/:userId` | — | — | `200 OK` (HTML / PUG), `404` | Рендерить HTML-сторінку профілю користувача (`views/users/show.pug`). |
| `POST` | `/users` | `isAuthenticated`, `validationMiddleware` | Cookie: `connect.sid=<id>`<br>Body: `{"name": "Alice"}` | `201 Created`, `400`, `401` | Створює нового користувача (доступно лише авторизованим через Passport користувачам). |
| `PUT` | `/users/:userId` | `isAuthenticated`, `validationMiddleware` | Cookie: `connect.sid=<id>`<br>Body: `{"name": "Bob"}` | `200 OK`, `400`, `401`, `404` | Оновлює ім'я користувача за ID. |
| `DELETE` | `/users/:userId` | `isAuthenticated` | Cookie: `connect.sid=<id>` | `204 No Content`, `401`, `404` | Видаляє користувача за ID. |

### 4. Статті (`/articles`) — Шаблонізатор EJS

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `GET` | `/articles` | — | — | `200 OK` (HTML / EJS) | Рендерить HTML-сторінку зі списком статей (`views/articles/index.ejs`) з урахуванням теми з cookie та `favicon.ico`. |
| `GET` | `/articles/:articleId` | — | — | `200 OK` (HTML / EJS), `404` | Рендерить HTML-сторінку деталей статті (`views/articles/show.ejs`). |
| `POST` | `/articles` | `isAuthenticated`, `checkArticlePermissions`, `validateArticleData` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`)<br>Body: `{"title": "Passport Auth"}` | `201 Created`, `400`, `401`, `403` | Створює нову статтю. |
| `PUT` | `/articles/:articleId` | `isAuthenticated`, `checkArticlePermissions`, `validateArticleData` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`)<br>Body: `{"title": "Updated"}` | `200 OK`, `400`, `401`, `403`, `404` | Оновлює заголовок статті за ID. |
| `DELETE` | `/articles/:articleId` | `isAuthenticated`, `checkArticlePermissions` | Cookie: `connect.sid=<id>` (роль `admin`/`editor`) | `204 No Content`, `401`, `403`, `404` | Видаляє статтю за ID. |

---

## Приклади тестування через curl

```bash
# 1. Спроба доступу до /protected без авторизації (401 Unauthorized)
curl -i http://localhost:3000/protected

# 2. Реєстрація користувача з email та паролем (зберігає httpOnly cookie connect.sid у cookies.txt)
curl -i -c cookies.txt -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "alina@example.com", "password": "secret123"}'

# 3. Доступ до захищеного маршруту /protected із активною сесією Passport (200 OK)
curl -i -b cookies.txt http://localhost:3000/protected

# 4. Перевірка профілю користувача (200 OK)
curl -i -b cookies.txt http://localhost:3000/auth/profile

# 5. Вихід із системи та знищення сесії (200 OK)
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/logout

# 6. Вхід через локальну стратегію Passport (email + password)
curl -i -c cookies.txt -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alina@example.com", "password": "secret123"}'
```