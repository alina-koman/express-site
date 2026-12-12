import { Router } from 'express'
import { register, login, logout } from '../controllers/auth.controller.mjs'
import { authenticateJwt } from '../middlewares/auth.middleware.mjs'

const router = Router()

router.post('register', authenticateJwt, register)
router.post('/login', authenticateJwt, login)
router.post('/logout', logout)