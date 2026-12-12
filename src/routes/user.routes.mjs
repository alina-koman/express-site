import { Router } from 'express';
import {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
} from '../controllers/user.controller.mjs'
import { authenticateJwt } from '../middlewares/auth.middleware.mjs';
import { validationMiddleware } from '../middlewares/validation.middleware.mjs';

const router = new Router()

router.get('/', getUsers)
router.post('/', authenticateJwt, validationMiddleware, createUser)
router.get('/:userId', getUserById)
router.put('/:userId', authenticateJwt, validationMiddleware, updateUser)
router.delete('/:userId', authenticateJwt, deleteUser)

export default router