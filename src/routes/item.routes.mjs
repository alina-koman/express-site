import { Router } from 'express'
import { getItems } from '../controllers/item.controller.mjs'

const router = new Router()

router.get('/', getItems)

export default router