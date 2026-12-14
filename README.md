# Express MVC Web Server (PUG, EJS, Cookies & JWT)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок за допомогою шаблонізаторів **PUG** і **EJS**, роздачу статичних файлів (`favicon.ico`, CSS), збереження налаштувань теми оформлення користувача у **Cookies** (`cookie-parser`) та автентифікацію через **JWT** (`jsonwebtoken`) у захищених `httpOnly` cookies.

---

## Основні можливості

- **Архітектура MVC:** чітке розділення відповідальності між моделями (`models`), представленнями (`views`), контролерами (`controllers`), маршрутами (`routes`) та мідлварами (`middlewares`).
- **Статичні файли:** роздача `favicon.ico` та стилів `styles.css` із директорії `public/` з підключенням `<link rel="icon" href="/favicon.ico">` у всіх шаблонах.
- **Мульти-шаблонізація (PUG + EJS):**
    - маршрути `/users` та `/users/:userId` рендеряться рушієм **PUG**;
    - маршрути `/articles` та `/articles/:articleId` рендеряться рушієм **EJS**.
- **Персоналізація через Cookies (`cookie-parser`):** вибір та збереження світлої або темної теми оформлення сайту (`light` / `dark`) у cookie на 30 днів із автоматичним застосуванням до всіх PUG та EJS сторінок та захистом від Open Redirect.
- **Авторизація через JWT (`jsonwebtoken` + `bcryptjs`):** маршрути реєстрації (`/auth/register`), входу (`/auth/login`), виходу (`/auth/logout`) та профілю (`/auth/profile`) із хешуванням паролів за допомогою `bcryptjs`, серверним призначенням ролей, генерацією JWT і збереженням токена у захищеному `httpOnly` cookie.
- **Глобальна обробка помилок:** перехоплення неіснуючих маршрутів (`404 Not Found`) та внутрішніх збоїв сервера (`500 Internal Server Error`).

---

## Технологічний стек

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js (`^5.3.0`)
- **Template Engines:** `pug`, `ejs`
- **Cookies & Auth:** `cookie-parser`, `jsonwebtoken`, `bcryptjs`, `express-session`, `dotenv`
- **Сховище даних:** In-memory `Map` з генерацією унікальних ідентифікаторів через `crypto.randomUUID()`

---

## Структура проєкту

```text
express-site/
├── public/
│   ├── favicon.ico                    # Іконка сайту для всіх HTML-сторінок
│   └── css/
│       └── styles.css                 # Стилі світлої та темної теми (PUG + EJS)
├── src/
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
│   │   ├── auth.controller.mjs        # Реєстрація, вхід, вихід, профіль та генерація JWT
│   │   ├── theme.controller.mjs       # Збереження теми оформлення у cookies
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Перевірка JWT із httpOnly cookie
│   │   ├── validation.middleware.mjs  # Валідація вхідних даних (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка прав доступу до статей за JWT-роллю
│   │   └── error.middleware.mjs       # Глобальна обробка помилок (404, 500)
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку
│   │   ├── auth.routes.mjs            # Маршрути /auth/register, /login, /logout, /profile
│   │   ├── theme.routes.mjs           # Маршрут /theme для збереження теми в cookies
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу, Express, static, cookie-parser, views
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Встановлення та запуск

### Передумови

- Встановлений Node.js версії 18.x або новішої.
- Менеджер пакетів npm.

### Покрокова інструкція

Клонуйте репозиторій та перейдіть у директорію проєкту:

```bash
git clone git@github.com:alina-koman/express-site.git
cd express-site
```

Встановіть залежності:

```bash
npm install
```

Налаштуйте змінні середовища: створіть файл `.env` у корені проєкту (на основі `.env.example`) та вкажіть секретні ключі:

```
PORT=3000
JWT_SECRET=your_super_secret_jwt_key
SESSION_SECRET=your_super_secret_session_key
```

Запустіть сервер:

Стандартний запуск:
```bash
npm start
```

Запуск у режимі розробки (з автоматичним перезапуском при зміні файлів):
```bash
npm run dev
```

Після запуску сервер працює на порту 3000: http://localhost:3000.

## Архітектура мідлварів

| Мідлвар | Файл | Область дії | Призначення |
|---|---|---|---|
| `express.static` | `src/server.mjs` | Глобально (`/favicon.ico`, `/css/...`) | Роздає статичні файли з директорії `public/`. |
| `cookieParser` | `src/server.mjs` | Глобально (`app.use`) | Парсить заголовок `Cookie` та заповнює об'єкт `req.cookies`. |
| `themeMiddleware` | `src/server.mjs` | Глобально (`app.use`) | Зчитує `req.cookies.theme` (`light` або `dark`) і передає його в `res.locals.theme` для всіх шаблонів PUG та EJS. |
| `loggerMiddleware` | `src/middlewares/logger.middleware.mjs` | `GET /` | Виводить у консоль мітку часу (ISO), HTTP-метод та URL запиту. |
| `authenticateJwt` | `src/middlewares/auth.middleware.mjs` | `/auth/profile`, `POST/PUT/DELETE` на `/users` та `/articles` | Зчитує JWT із `req.cookies.token`, перевіряє підпис за допомогою `jwt.verify()` та додає `req.user`. Повертає `401 Unauthorized` за відсутності або невалідності токена. |
| `validationMiddleware` | `src/middlewares/validation.middleware.mjs` | `POST /users`, `PUT /users/:userId` | Перевіряє, що `req.body.name` є непорожнім рядком. Інакше повертає `400 Bad Request`. |
| `checkArticlePermissions` | `src/middlewares/permissions.middleware.mjs` | `/articles`, `/articles/:articleId` | Дозволяє GET-запити всім, але для POST, PUT, DELETE перевіряє роль `admin` або `editor` із декодованого JWT (`req.user.role`). Інакше повертає `403 Forbidden`. |
| `validateArticleData` | `src/middlewares/validation.middleware.mjs` | `POST /articles`, `PUT /articles/:articleId` | Перевіряє, що `req.body.title` є непорожнім рядком. Інакше повертає `400 Bad Request`. |
| `notFoundHandler` | `src/middlewares/error.middleware.mjs` | Усі невідомі маршрути | Повертає `404 Not Found` для запитів на неіснуючі URL. |
| `errorHandler` | `src/middlewares/error.middleware.mjs` | Глобально (4 аргументи) | Логує стек викликів помилки та повертає `500 Internal Server Error`. |

## Довідник маршрутів

### 1. Кореневий маршрут та тема оформлення (Cookies)

| Метод | Маршрут | Мідлвари | Тіло / Параметри | Коди відповідей | Опис |
|---|---|---|---|---|---|
| GET | `/` | `loggerMiddleware` | — | `200 OK` (Get root route) | Повертає текстове привітання та логує запит. |
| POST | `/theme` | — | Body: `{"theme": "dark"}` або `{"theme": "light"}` | `200 OK`, `400` | Зберігає обрану тему у cookie `theme` на 30 днів. |
| GET | `/theme?theme=dark` | — | Query: `theme=dark` / `theme=light` | `302 Redirect`, `400` | Перемикає тему з браузера, зберігає cookie `theme` та перенаправляє на безпечний внутрішній маршрут. |

### 2. Авторизація через JWT (`/auth`)

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| POST | `/auth/register` | — | Body: `{"username": "alina", "password": "secret123"}` | `201 Created`, `400`, `409 Conflict` | Хешує пароль (bcryptjs), реєструє користувача із серверною роллю (`user`, або `admin` для облікового запису admin), генерує JWT та зберігає його в httpOnly cookie `token`. |
| POST | `/auth/login` | — | Body: `{"username": "alina", "password": "secret123"}` | `200 OK`, `400`, `401 Unauthorized` | Перевіряє пароль через `bcrypt.compare()`, генерує JWT та зберігає його в httpOnly cookie `token`. |
| POST | `/auth/logout` | — | — | `200 OK` | Очищує cookie `token` та завершує сеанс користувача. |
| GET | `/auth/profile` | `authenticateJwt` | Cookie: `token=<jwt>` | `200 OK`, `401 Unauthorized` | Повертає ім'я та роль поточного автентифікованого користувача з JWT. |

### 3. Користувачі (`/users`) — Шаблонізатор PUG

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| GET | `/users` | — | — | `200 OK` (HTML / PUG) | Рендерить HTML-сторінку зі списком користувачів (`views/users/index.pug`) з урахуванням теми з cookie та favicon.ico. |
| GET | `/users/:userId` | — | — | `200 OK` (HTML / PUG), `404` | Рендерить HTML-сторінку профілю користувача (`views/users/show.pug`) з його ID та ім'ям. |
| POST | `/users` | `authenticateJwt`, `validationMiddleware` | Cookie: `token=<jwt>`, Body: `{"name": "Alice"}` | `201 Created`, `400`, `401` | Створює нового користувача з унікальним `crypto.randomUUID()`. |
| PUT | `/users/:userId` | `authenticateJwt`, `validationMiddleware` | Cookie: `token=<jwt>`, Body: `{"name": "Bob"}` | `200 OK`, `400`, `401`, `404` | Оновлює ім'я користувача за ID. |
| DELETE | `/users/:userId` | `authenticateJwt` | Cookie: `token=<jwt>` | `204 No Content`, `401`, `404` | Видаляє користувача за ID. |

### 4. Статті (`/articles`) — Шаблонізатор EJS

| Метод | Маршрут | Мідлвари | Тіло / Cookie | Коди відповідей | Опис |
|---|---|---|---|---|---|
| GET | `/articles` | — | — | `200 OK` (HTML / EJS) | Рендерить HTML-сторінку зі списком статей (`views/articles/index.ejs`) з урахуванням теми з cookie та favicon.ico. |
| GET | `/articles/:articleId` | — | — | `200 OK` (HTML / EJS), `404` | Рендерить HTML-сторінку деталей статті (`views/articles/show.ejs`) з її ID та заголовком. |
| POST | `/articles` | `authenticateJwt`, `checkArticlePermissions`, `validateArticleData` | Cookie: `token=<jwt>` (роль admin/editor), Body: `{"title": "Express JWT"}` | `201 Created`, `400`, `401`, `403` | Створює нову статтю з унікальним `crypto.randomUUID()`. |
| PUT | `/articles/:articleId` | `authenticateJwt`, `checkArticlePermissions`, `validateArticleData` | Cookie: `token=<jwt>` (роль admin/editor), Body: `{"title": "Updated"}` | `200 OK`, `400`, `401`, `403`, `404` | Оновлює заголовок статті за ID. |
| DELETE | `/articles/:articleId` | `authenticateJwt`, `checkArticlePermissions` | Cookie: `token=<jwt>` (роль admin/editor) | `204 No Content`, `401`, `403`, `404` | Видаляє статтю за ID. |

## Приклади тестування через curl

```bash
# 1. Реєстрація адміністратора та збереження JWT у httpOnly cookie (файл cookies.txt)
curl -i -c cookies.txt -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "secret123"}'

# 2. Перевірка захищеного профілю за допомогою збереженого cookie
curl -i -b cookies.txt http://localhost:3000/auth/profile

# 3. Створення користувача на захищеному маршруті
curl -i -b cookies.txt -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice"}'

# 4. Створення статті (доступно для автентифікованого користувача з роллю admin)
curl -i -b cookies.txt -X POST http://localhost:3000/articles \
  -H "Content-Type: application/json" \
  -d '{"title": "Securing Express with JWT"}'

# 5. Збереження темної теми оформлення у cookie
curl -i -c cookies.txt -X POST http://localhost:3000/theme \
  -H "Content-Type: application/json" \
  -d '{"theme": "dark"}'

# 6. Вихід із системи (очищення JWT cookie)
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/logout
```