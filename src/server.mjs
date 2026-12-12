// Реалізація EXPRESS сервера відповідно до завдання, описаного у файлі ASSIGNMENT.md
// Імпортуємо необхідні модулі
import express from 'express'
import session from 'express-session'
import path from 'path'
import { fileURLToPath } from 'url'
import router from './routes/index.mjs'
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Створюємо EXPRESS сервер
const app = express()
const PORT = process.env.PORT || 3000

app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'pug')

app.use(express.static(path.join(__dirname, '../public')))

app.use(express.json())
app.use(
    session({
        secret: process.env.SECRET || 'super-secret-key-change-in-prod',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60,
        }
    })
)
app.use(router)

app.use(notFoundHandler)
app.use(errorHandler)

const server = app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`)
})

// Експорт для тестів
export { server, app };
