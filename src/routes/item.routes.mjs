import { Router } from 'express'
import {
    getItems,
    findItems,
    insertOneItem,
    insertManyItems,
    updateOneItem,
    updateManyItems,
    replaceOneItem,
    deleteOneItem,
    deleteManyItems,
} from '../controllers/item.controller.mjs'

const router = new Router()

router.get('/', getItems)
router.get('/api', findItems)

router.post('/api/one', insertOneItem)
router.post('/api/many', insertManyItems)

router.patch('/api/one/:id', updateOneItem)
router.patch('/api/many', updateManyItems)
router.put('/api/one/:id', replaceOneItem)

router.delete('/api/one/:id', deleteOneItem)
router.delete('/api/many', deleteManyItems)

export default router