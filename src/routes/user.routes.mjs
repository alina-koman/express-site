import { Router } from 'express';
import {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
} from '../controllers/user.controller.mjs'
import { isAuthenticated } from '../middlewares/auth.middleware.mjs'
import { requireAdmin, checkUserUpdatePermissions } from '../middlewares/permissions.middleware.mjs'
import { validationMiddleware } from '../middlewares/validation.middleware.mjs'

const router = new Router()

router.get('/', getUsers)
router.post('/', isAuthenticated, requireAdmin, validationMiddleware, createUser)
router.get('/:userId', getUserById)
router.put('/:userId', isAuthenticated, checkUserUpdatePermissions, validationMiddleware, updateUser)
router.delete('/:userId', isAuthenticated, requireAdmin, deleteUser)

export default router