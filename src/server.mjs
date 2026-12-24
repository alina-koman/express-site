// Реалізація EXPRESS сервера відповідно до завдання, описаного у файлі ASSIGNMENT.md
// Імпортуємо необхідні модулі
import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import cookieParser from 'cookie-parser'
import path from 'path'
import { fileURLToPath } from 'url'
import passport from './config/passport.mjs'
import { connectDB } from './config/db.mjs'
import { seedInitialItems } from './models/item.model.mjs'
import { seedInitialArticles } from './models/article.model.mjs'
import router from './routes/index.mjs'
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.mjs'

const validateSecret = (secret, name) => {
    if (!secret || secret.trim() === '' || secret.trim().toLowerCase() === 'null') {
        throw new Error(`Invalid or missing required environment variable: ${name}`)
    }
}

validateSecret(process.env.SESSION_SECRET, 'SESSION_SECRET')

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Створюємо EXPRESS сервер
const app = express()
const PORT = process.env.PORT || 3000
const isSecureCookie =
    process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true';

app.set('trust proxy', 1);
app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'pug')

app.use(express.static(path.join(__dirname, '../public')))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use((req, res, next) => {
    res.locals.theme = req.cookies.theme === 'dark' ? 'dark' : 'light'
    next()
})

app.use(
    session({
        name: 'connect.sid',
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: isSecureCookie,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 24,
        }
    })
)

app.use(passport.initialize())
app.use(passport.session())

app.use(router)

app.use(notFoundHandler)
app.use(errorHandler)

await connectDB()
await seedInitialItems()
await seedInitialArticles()

const server = app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`)
})

// Експорт для тестів
export { server, app };
