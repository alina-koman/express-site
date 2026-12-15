import { Router } from 'express'
import { register, login, logout, getProfile } from '../controllers/auth.controller.mjs'
import { authenticateJwt } from '../middlewares/auth.middleware.mjs'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)
router.get('/profile', authenticateJwt, getProfile)

export default router