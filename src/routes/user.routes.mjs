import { Router } from 'express';
import {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
} from '../controllers/user.controller.mjs'
import { basicAuth } from '../middlewares/auth.middleware.mjs';
import { validationMiddleware } from '../middlewares/validation.middleware.mjs';

const router = new Router()

router.get('/', getUsers)
router.post('/', basicAuth, validationMiddleware, createUser)
router.get('/:userId', getUserById)
router.put('/:userId', basicAuth, validationMiddleware, updateUser)
router.delete('/:userId', basicAuth, deleteUser)

export default router