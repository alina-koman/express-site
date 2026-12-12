# Express MVC Web Server (PUG, EJS & Middleware)

Модульний вебсервер на базі **Node.js** та **Express.js** із підтримкою ES-модулів (`.mjs`), побудований за архітектурним патерном **MVC** (Models, Views, Controllers, Routes, Middlewares). Проєкт поєднує рендеринг HTML-сторінок за допомогою шаблонізаторів **PUG** (для розділу користувачів) та **EJS** (для розділу статей), роздачу статичних CSS-стилів, а також систему проміжних обробників для сесій, логування, аутентифікації, валідації та розмежування прав доступу.

---

## Основні можливості

- **Повноцінна архітектура MVC:** чітке розділення відповідальності між даними (`models`), представленнями (`views`), бізнес-логікою (`controllers`), маршрутизацією (`routes`) та проміжними обробниками (`middlewares`).
- **Мульти-шаблонізація (PUG + EJS):**
    - сторінки `/users` та `/users/:userId` рендеряться рушієм **PUG**;
    - сторінки `/articles` та `/articles/:articleId` рендеряться рушієм **EJS**.
- **Статичні ресурси:** роздача CSS-стилів із директорії `public/css/styles.css` через `express.static`.
- **Управління сесіями:** використання `express-session` із захищеними `httpOnly` cookie.
- **Захист та валідація:** аутентифікація через заголовок `Authorization` для модифікації користувачів, перевірка ролей (`admin` / `editor`) для модифікації статей та валідація тіла запиту.
- **Глобальна обробка помилок:** перехоплення неіснуючих маршрутів (`404 Not Found`) та внутрішніх збоїв сервера (`500 Internal Server Error`).

---

## Технологічний стек

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js (`^4.21.2`)
- **Template Engines:** `pug`, `ejs`
- **Session Management:** `express-session` (`^1.18.1`)
- **Сховище даних:** In-memory `Map` (інкапсульовано у шарі моделей)

---

## Структура проєкту

```text
express-site/
├── public/
│   └── css/
│       └── styles.css                 # Загальні CSS-стилі для PUG та EJS сторінок
├── src/
│   ├── models/                        # M — Шар даних (сховища Map)
│   │   ├── user.model.mjs             # Колекція користувачів
│   │   └── article.model.mjs          # Колекція статей
│   ├── views/                         # V — Шар представлень (HTML-шаблони)
│   │   ├── users/
│   │   │   ├── index.pug              # Шаблон списку користувачів (/users)
│   │   │   └── show.pug               # Шаблон деталей користувача (/users/:userId)
│   │   └── articles/
│   │       ├── index.ejs              # Шаблон списку статей (/articles)
│   │       └── show.ejs               # Шаблон деталей статті (/articles/:articleId)
│   ├── controllers/                   # C — Бізнес-логіка обробки запитів і рендерингу
│   │   ├── root.controller.mjs        # Обробник кореневого маршруту
│   │   ├── user.controller.mjs        # Рендеринг PUG та CRUD для /users
│   │   └── article.controller.mjs     # Рендеринг EJS та CRUD для /articles
│   ├── middlewares/                   # Проміжні обробники (Middleware)
│   │   ├── logger.middleware.mjs      # Логування вхідних запитів
│   │   ├── auth.middleware.mjs        # Аутентифікація користувачів
│   │   ├── validation.middleware.mjs  # Валідація тіла запиту (POST / PUT)
│   │   ├── permissions.middleware.mjs # Перевірка прав доступу до статей
│   │   └── error.middleware.mjs       # Глобальна обробка помилок (404, 500)
│   ├── routes/                        # Маршрути та підключення мідлварів
│   │   ├── index.mjs                  # Головний роутер додатку
│   │   ├── user.routes.mjs            # Маршрути /users та /users/:userId
│   │   └── article.routes.mjs         # Маршрути /articles та /articles/:articleId
│   └── server.mjs                     # Точка входу, налаштування Express, views, static та сесій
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

1. Клонуйте репозиторій та перейдіть у директорію проєкту:

   ```bash
   git clone git@github.com:alina-koman/express-site.git
   cd express-site
   ```

2. Встановіть залежності (включно з `pug` та `ejs`):

   ```bash
   npm install
   ```

3. Запустіть сервер:

    - Стандартний запуск:

      ```bash
      npm start
      ```

    - Запуск у режимі розробки (з автоматичним перезапуском при зміні файлів):

      ```bash
      npm run dev
      ```

Після запуску сервер слухає порт `3000` за адресою: `http://localhost:3000`.

---

## Архітектура мідлварів

| Мідлвар | Файл | Область дії | Призначення |
|---|---|---|---|
| `express.static` | `src/server.mjs` | Глобально (`/css/...`) | Роздає статичні CSS-файли з директорії `public/`. |
| `session` | `src/server.mjs` | Глобально (`app.use`) | Ініціалізує сесію користувача та зберігає підписаний `sessionId` у `httpOnly` cookie на 1 годину. |
| `loggerMiddleware` | `src/middlewares/logger.middleware.mjs` | `GET /` | Виводить у консоль мітку часу (ISO), HTTP-метод та URL запиту. |
| `basicAuth` | `src/middlewares/auth.middleware.mjs` | `POST`, `PUT`, `DELETE` на `/users` | Перевіряє наявність заголовка `Authorization`. За відсутності повертає `401 Unauthorized`. |
| `validationMiddleware` | `src/middlewares/validation.middleware.mjs` | `POST /users`, `PUT /users/:userId` | Перевіряє, що `req.body.name` є непорожнім рядком, та обрізає зайві пробіли. Інакше повертає `400 Bad Request`. |
| `checkArticlePermissions` | `src/middlewares/permissions.middleware.mjs` | `/articles`, `/articles/:articleId` | Дозволяє `GET`-запити всім, але для `POST`, `PUT`, `DELETE` вимагає роль `admin` або `editor` (у `req.session.role` або заголовку `x-user-role`). Інакше повертає `403 Forbidden`. |
| `validateArticleData` | `src/middlewares/validation.middleware.mjs` | `POST /articles`, `PUT /articles/:articleId` | Перевіряє, що `req.body.title` є непорожнім рядком. Інакше повертає `400 Bad Request`. |
| `notFoundHandler` | `src/middlewares/error.middleware.mjs` | Усі невідомі маршрути | Повертає `404 Not Found` для запитів на неіснуючі URL. |
| `errorHandler` | `src/middlewares/error.middleware.mjs` | Глобально (4 аргументи) | Логує стек викликів помилки та повертає `500 Internal Server Error`. |

---

## Довідник маршрутів

### 1. Кореневий маршрут

| Метод | Маршрут | Мідлвари | Відповідь | Опис |
|---|---|---|---|---|
| `GET` | `/` | `loggerMiddleware` | `200 OK` (`Get root route`) | Повертає привітання та логує вхідний запит. |

### 2. Користувачі (`/users`) — Шаблонізатор PUG

| Метод | Маршрут | Мідлвари | Тіло / Заголовки | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `GET` | `/users` | — | — | `200 OK` (HTML / PUG) | Рендерить HTML-сторінку зі списком усіх користувачів (`views/users/index.pug`). |
| `GET` | `/users/:userId` | — | — | `200 OK` (HTML / PUG), `404` | Рендерить HTML-сторінку з деталями користувача (`views/users/show.pug`). |
| `POST` | `/users` | `basicAuth`, `validationMiddleware` | Header: `Authorization`<br>Body: `{"name": "Alice"}` | `201 Created`, `400`, `401` | Створює нового користувача. |
| `PUT` | `/users/:userId` | `basicAuth`, `validationMiddleware` | Header: `Authorization`<br>Body: `{"name": "Bob"}` | `200 OK`, `400`, `401`, `404` | Оновлює ім'я існуючого користувача. |
| `DELETE` | `/users/:userId` | `basicAuth` | Header: `Authorization` | `204 No Content`, `401`, `404` | Видаляє користувача за його `userId`. |

### 3. Статті (`/articles`) — Шаблонізатор EJS

| Метод | Маршрут | Мідлвари | Тіло / Заголовки | Коди відповідей | Опис |
|---|---|---|---|---|---|
| `GET` | `/articles` | `checkArticlePermissions` | — | `200 OK` (HTML / EJS) | Рендерить HTML-сторінку зі списком усіх статей (`views/articles/index.ejs`). |
| `GET` | `/articles/:articleId` | `checkArticlePermissions` | — | `200 OK` (HTML / EJS), `404` | Рендерить HTML-сторінку з деталями статті (`views/articles/show.ejs`). |
| `POST` | `/articles` | `checkArticlePermissions`, `validateArticleData` | Header: `x-user-role: admin`<br>Body: `{"title": "Node.js Guide"}` | `201 Created`, `400`, `403` | Створює нову статтю. |
| `PUT` | `/articles/:articleId` | `checkArticlePermissions`, `validateArticleData` | Header: `x-user-role: editor`<br>Body: `{"title": "Updated Title"}` | `200 OK`, `400`, `403`, `404` | Оновлює заголовок існуючої статті. |
| `DELETE` | `/articles/:articleId` | `checkArticlePermissions` | Header: `x-user-role: admin` | `204 No Content`, `403`, `404` | Видаляє статтю за її `articleId`. |