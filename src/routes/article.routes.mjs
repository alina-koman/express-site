import { Router } from 'express';
import {
    getArticles,
    createArticle,
    getArticleById,
    updateArticle,
    deleteArticle,
} from '../controllers/article.controller.mjs'
import { isAuthenticated } from '../middlewares/auth.middleware.mjs'
import { checkArticlePermissions } from '../middlewares/permissions.middleware.mjs';
import { validateArticleData } from '../middlewares/validation.middleware.mjs';

const router = new Router()

router.get('/', getArticles)
router.get('/:articleId', getArticleById)

router.post('/', isAuthenticated, checkArticlePermissions, validateArticleData, createArticle)
router.put('/:articleId', isAuthenticated, checkArticlePermissions, validateArticleData, updateArticle)
router.delete('/:articleId', isAuthenticated, checkArticlePermissions, deleteArticle)

export default router