import { Item } from '../models/item.model.mjs';

export const getItems = async (req, res, next) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 }).lean()
        res.status(200).render('items/index.pug', { items })
    } catch (err) {
        next(err)
    }
}