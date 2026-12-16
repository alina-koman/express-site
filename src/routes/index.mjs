import { Router } from 'express'
import { getRoot } from '../controllers/root.controller.mjs'
import { getProtected } from '../controllers/auth.controller.mjs'
import { loggerMiddleware } from '../middlewares/logger.middleware.mjs'
import { isAuthenticated } from '../middlewares/auth.middleware.mjs'
import userRoutes from './user.routes.mjs'
import articleRoutes from './article.routes.mjs'
import themeRoutes from './theme.routes.mjs'
import authRoutes from './auth.routes.mjs'
import itemRoutes from './item.routes.mjs'

const router = new Router()

router.get('/', loggerMiddleware, getRoot)
router.get('/prorected', isAuthenticated, getProtected)

router.use('/auth', authRoutes)
router.use('/theme', themeRoutes)
router.use('/users', userRoutes)
router.use('/articles', articleRoutes)
router.use('/items', itemRoutes)

export default router