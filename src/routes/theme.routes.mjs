import { Router } from 'express';
import { setTheme } from '../controllers/theme.controller.mjs'

const router = Router()

router.post('/', setTheme)
router.get('/', setTheme)

export default router;