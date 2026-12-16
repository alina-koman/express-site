import mongoose from 'mongoose';
import { Item } from '../models/item.model.mjs';

const ALLOWED_FIELDS = new Set(['_id', 'title', 'description', 'category', 'createdAt', 'updatedAt']);

const parseObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return new mongoose.Types.ObjectId(id);
};

const buildProjection = (query) => {
    const projection = {};

    if (typeof query.fields === 'string' && query.fields.trim() !== '') {
        const requested = query.fields
            .split(',')
            .map((f) => f.trim())
            .filter((f) => ALLOWED_FIELDS.has(f));

        if (requested.length > 0) {
            requested.forEach((field) => {
                projection[field] = 1;
            });
            if (!requested.includes('_id')) {
                projection._id = 0;
            }
            return projection;
        }
    }

    if (typeof query.exclude === 'string' && query.exclude.trim() !== '') {
        const excluded = query.exclude
            .split(',')
            .map((f) => f.trim())
            .filter((f) => ALLOWED_FIELDS.has(f) && f !== '_id');

        excluded.forEach((field) => {
            projection[field] = 0;
        });
    }

    return projection;
};

export const getItems = async (req, res, next) => {
    try {
        const filter = {};
        if (typeof req.query.category === 'string' && req.query.category.trim() !== '') {
            filter.category = req.query.category.trim();
        }

        const projection = buildProjection(req.query);
        const items = await Item.collection
            .find(filter, { projection })
            .sort({ createdAt: -1 })
            .toArray();

        res.status(200).render('items/index.pug', { items });
    } catch (err) {
        next(err);
    }
};

export const findItems = async (req, res, next) => {
    try {
        const filter = {};
        if (typeof req.query.category === 'string' && req.query.category.trim() !== '') {
            filter.category = req.query.category.trim();
        }
        if (typeof req.query.title === 'string' && req.query.title.trim() !== '') {
            filter.title = req.query.title.trim();
        }

        const projection = buildProjection(req.query);
        const items = await Item.collection
            .find(filter, { projection })
            .sort({ createdAt: -1 })
            .toArray();

        res.status(200).json({
            count: items.length,
            filter,
            projection,
            items,
        });
    } catch (err) {
        next(err);
    }
};

export const insertOneItem = async (req, res, next) => {
    try {
        const { title, description, category } = req.body || {};

        const doc = new Item({ title, description, category });
        await doc.validate();

        const now = new Date();
        const payload = {
            title: doc.title,
            description: doc.description,
            category: doc.category,
            createdAt: now,
            updatedAt: now,
        };

        const result = await Item.collection.insertOne(payload);

        res.status(201).json({
            acknowledged: result.acknowledged,
            insertedId: result.insertedId,
            item: { _id: result.insertedId, ...payload },
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }
        next(err);
    }
};

export const insertManyItems = async (req, res, next) => {
    try {
        const rawItems = Array.isArray(req.body) ? req.body : req.body?.items;

        if (!Array.isArray(rawItems) || rawItems.length === 0) {
            return res.status(400).json({
                error: 'Bad Request: Provide a non-empty array of items in body or body.items',
            });
        }

        const now = new Date();
        const validatedDocs = [];

        for (const raw of rawItems) {
            const doc = new Item(raw);
            await doc.validate();
            validatedDocs.push({
                title: doc.title,
                description: doc.description,
                category: doc.category,
                createdAt: now,
                updatedAt: now,
            });
        }

        const result = await Item.collection.insertMany(validatedDocs);

        res.status(201).json({
            acknowledged: result.acknowledged,
            insertedCount: result.insertedCount,
            insertedIds: result.insertedIds,
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }
        next(err);
    }
};

export const updateOneItem = async (req, res, next) => {
    try {
        const objectId = parseObjectId(req.params.id);
        if (!objectId) {
            return res.status(400).json({ error: 'Bad Request: Invalid MongoDB ObjectId' });
        }

        const { title, description, category } = req.body || {};
        const updates = {};

        if (typeof title === 'string' && title.trim() !== '') updates.title = title.trim();
        if (typeof description === 'string' && description.trim() !== '') updates.description = description.trim();
        if (typeof category === 'string' && category.trim() !== '') updates.category = category.trim();

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'Bad Request: Provide at least one valid field to update' });
        }

        updates.updatedAt = new Date();

        const result = await Item.collection.updateOne({ _id: objectId }, { $set: updates });

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Not Found: Item with given ID does not exist' });
        }

        res.status(200).json({
            acknowledged: result.acknowledged,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
        });
    } catch (err) {
        next(err);
    }
};

export const updateManyItems = async (req, res, next) => {
    try {
        const { filter, update } = req.body || {};

        if (!filter || typeof filter !== 'object' || Array.isArray(filter) || Object.keys(filter).length === 0) {
            return res.status(400).json({ error: 'Bad Request: Non-empty filter object is required' });
        }

        if (!update || typeof update !== 'object' || Array.isArray(update)) {
            return res.status(400).json({ error: 'Bad Request: Update object is required' });
        }

        const safeUpdate = {};
        if (typeof update.title === 'string' && update.title.trim() !== '') safeUpdate.title = update.title.trim();
        if (typeof update.description === 'string' && update.description.trim() !== '') {
            safeUpdate.description = update.description.trim();
        }
        if (typeof update.category === 'string' && update.category.trim() !== '') {
            safeUpdate.category = update.category.trim();
        }

        if (Object.keys(safeUpdate).length === 0) {
            return res.status(400).json({ error: 'Bad Request: Provide at least one valid field in update' });
        }

        safeUpdate.updatedAt = new Date();

        const result = await Item.collection.updateMany(filter, { $set: safeUpdate });

        res.status(200).json({
            acknowledged: result.acknowledged,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
        });
    } catch (err) {
        next(err);
    }
};

export const replaceOneItem = async (req, res, next) => {
    try {
        const objectId = parseObjectId(req.params.id);
        if (!objectId) {
            return res.status(400).json({ error: 'Bad Request: Invalid MongoDB ObjectId' });
        }

        const { title, description, category } = req.body || {};
        const doc = new Item({ title, description, category });
        await doc.validate();

        const now = new Date();
        const replacement = {
            title: doc.title,
            description: doc.description,
            category: doc.category,
            createdAt: now,
            updatedAt: now,
        };

        const result = await Item.collection.replaceOne({ _id: objectId }, replacement);

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Not Found: Item with given ID does not exist' });
        }

        res.status(200).json({
            acknowledged: result.acknowledged,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
            item: { _id: objectId, ...replacement },
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }
        next(err);
    }
};

export const deleteOneItem = async (req, res, next) => {
    try {
        const objectId = parseObjectId(req.params.id);
        if (!objectId) {
            return res.status(400).json({ error: 'Bad Request: Invalid MongoDB ObjectId' });
        }

        const result = await Item.collection.deleteOne({ _id: objectId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Not Found: Item with given ID does not exist' });
        }

        res.status(200).json({
            acknowledged: result.acknowledged,
            deletedCount: result.deletedCount,
        });
    } catch (err) {
        next(err);
    }
};

export const deleteManyItems = async (req, res, next) => {
    try {
        const { filter } = req.body || {};

        if (!filter || typeof filter !== 'object' || Array.isArray(filter) || Object.keys(filter).length === 0) {
            return res.status(400).json({
                error: 'Bad Request: Non-empty filter object is required to prevent accidental collection wipe',
            });
        }

        const result = await Item.collection.deleteMany(filter);

        res.status(200).json({
            acknowledged: result.acknowledged,
            deletedCount: result.deletedCount,
        });
    } catch (err) {
        next(err);
    }
};