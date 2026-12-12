import { Router } from 'express'
import { getRoot } from '../controllers/root.controller.mjs'
import { loggerMiddleware } from '../middlewares/logger.middleware.mjs'
import userRoutes from './user.routes.mjs'
import articleRoutes from './article.routes.mjs'
import themeRoutes from './theme.routes.mjs'
import authRoutes from './auth.routes.mjs'

const router = new Router()

router.get('/', loggerMiddleware, getRoot)

router.use('/auth', authRoutes)
router.use('/theme', themeRoutes)
router.use('/users', userRoutes)
router.use('/articles', articleRoutes)

export default router