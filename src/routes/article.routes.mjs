import { Router } from 'express';
import {
    getArticles,
    createArticle,
    getArticleById,
    updateArticle,
    deleteArticle,
} from '../controllers/article.controller.mjs'
import { authenticateJwt } from '../middlewares/auth.middleware.mjs'
import { checkArticlePermissions } from '../middlewares/permissions.middleware.mjs';
import { validateArticleData } from '../middlewares/validation.middleware.mjs';

const router = new Router()

router.use(checkArticlePermissions)

router.get('/', getArticles)
router.post('/', authenticateJwt, validateArticleData, createArticle)
router.get('/:articleId', getArticleById)
router.put('/:articleId', authenticateJwt, validateArticleData, updateArticle)
router.delete('/:articleId', authenticateJwt, deleteArticle)

export default router