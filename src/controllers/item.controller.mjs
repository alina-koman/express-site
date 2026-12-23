import { once } from 'node:events';
import mongoose from 'mongoose';
import { Item } from '../models/item.model.mjs';

const ALLOWED_FIELDS = new Set(['_id', 'title', 'description', 'category', 'createdAt', 'updatedAt']);
const FILTERABLE_FIELDS = new Set(['title', 'description', 'category']);

const parseObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return new mongoose.Types.ObjectId(id);
};

const buildMutationFilter = (rawFilter) => {
    if (!rawFilter || typeof rawFilter !== 'object' || Array.isArray(rawFilter)) {
        return { error: 'Bad Request: Non-empty filter object is required' };
    }

    const keys = Object.keys(rawFilter);
    if (keys.length === 0) {
        return { error: 'Bad Request: Non-empty filter object is required' };
    }

    const safeFilter = {};

    for (const key of keys) {
        if (!FILTERABLE_FIELDS.has(key)) {
            return {
                error: `Bad Request: Filter field "${key}" is not allowed. Allowed fields: title, description, category`,
            };
        }

        const value = rawFilter[key];
        if (typeof value !== 'string' || value.trim() === '') {
            return {
                error: `Bad Request: Filter value for "${key}" must be a non-empty string`,
            };
        }

        safeFilter[key] = value.trim();
    }

    return { filter: safeFilter };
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
            .filter((f) => ALLOWED_FIELDS.has(f));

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
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({ error: 'Bad Request: Request body must be a JSON object' });
        }

        const { title, description, category } = req.body;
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
        if (err.name === 'ValidationError' || err.name === 'CastError') {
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
                error: 'Bad Request: Provide a non-empty array of item objects in body or body.items',
            });
        }

        const now = new Date();
        const validatedDocs = [];

        for (let i = 0; i < rawItems.length; i += 1) {
            const raw = rawItems[i];
            if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
                return res.status(400).json({
                    error: `Bad Request: Element at index ${i} must be a valid item object`,
                });
            }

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
        if (err.name === 'ValidationError' || err.name === 'CastError') {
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
        const { filter: rawFilter, update } = req.body || {};

        const { filter, error } = buildMutationFilter(rawFilter);
        if (error) {
            return res.status(400).json({ error });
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

        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({ error: 'Bad Request: Request body must be a JSON object' });
        }

        const { title, description, category } = req.body;
        const doc = new Item({ title, description, category });
        await doc.validate();

        const existing = await Item.collection.findOne(
            { _id: objectId },
            { projection: { createdAt: 1 } }
        );

        if (!existing) {
            return res.status(404).json({ error: 'Not Found: Item with given ID does not exist' });
        }

        const now = new Date();
        const replacement = {
            title: doc.title,
            description: doc.description,
            category: doc.category,
            createdAt: existing.createdAt || now,
            updatedAt: now,
        };

        const result = await Item.collection.replaceOne({ _id: objectId }, replacement);

        res.status(200).json({
            acknowledged: result.acknowledged,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
            item: { _id: objectId, ...replacement },
        });
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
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
        const { filter: rawFilter } = req.body || {};

        const { filter, error } = buildMutationFilter(rawFilter);
        if (error) {
            return res.status(400).json({ error });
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

export const streamItemsWithCursor = async (req, res, next) => {
    let cursor = null;
    const abortController = new AbortController();

    const handleClose = () => {
        if (!res.writableEnded) {
            abortController.abort();
            if (cursor) {
                cursor.close().catch(() => {});
            }
        }
    };

    res.on('close', handleClose);

    try {
        const filter = {};
        if (typeof req.query.category === 'string' && req.query.category.trim() !== '') {
            filter.category = req.query.category.trim();
        }

        const parsedBatchSize = Number.parseInt(req.query.batchSize, 10);
        const batchSize =
            Number.isInteger(parsedBatchSize) && parsedBatchSize > 0 && parsedBatchSize <= 1000
                ? parsedBatchSize
                : 100;

        const projection = buildProjection(req.query);

        cursor = Item.collection
            .find(filter, { projection })
            .sort({ createdAt: -1 })
            .batchSize(batchSize);

        res.status(200);
        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('X-Cursor-Batch-Size', String(batchSize));

        for await (const doc of cursor) {
            if (abortController.signal.aborted || res.destroyed) {
                break;
            }

            const chunk = `${JSON.stringify(doc)}\n`;
            const canContinue = res.write(chunk);

            if (!canContinue && !abortController.signal.aborted && !res.destroyed) {
                try {
                    await once(res, 'drain', { signal: abortController.signal });
                } catch (drainErr) {
                    if (drainErr.name === 'AbortError') {
                        break;
                    }
                    throw drainErr;
                }
            }
        }

        if (!res.writableEnded && !res.destroyed) {
            res.end();
        }
    } catch (err) {
        if (!res.headersSent) {
            return next(err);
        }

        if (!res.writableEnded && !res.destroyed) {
            res.write(`${JSON.stringify({ error: 'Stream interrupted due to database error' })}\n`);
            res.end();
        }
    } finally {
        res.off('close', handleClose);
        if (cursor) {
            await cursor.close().catch(() => {});
        }
    }
};

// Агрегаційний запит для статистичної аналітики колекції items
export const getItemsStats = async (req, res, next) => {
    try {
        const matchStage = {};
        if (typeof req.query.category === 'string' && req.query.category.trim() !== '') {
            matchStage.category = req.query.category.trim();
        }

        const pipeline = [
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            {
                $facet: {
                    overview: [
                        {
                            $group: {
                                _id: null,
                                totalItems: { $sum: 1 },
                                uniqueCategoriesSet: { $addToSet: '$category' },
                                avgTitleLength: { $avg: { $strLenCP: { $ifNull: ['$title', ''] } } },
                                avgDescriptionLength: { $avg: { $strLenCP: { $ifNull: ['$description', ''] } } },
                                totalDescriptionChars: { $sum: { $strLenCP: { $ifNull: ['$description', ''] } } },
                                oldestCreatedAt: { $min: '$createdAt' },
                                newestCreatedAt: { $max: '$createdAt' },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                totalItems: 1,
                                uniqueCategoriesCount: { $size: '$uniqueCategoriesSet' },
                                uniqueCategories: '$uniqueCategoriesSet',
                                avgTitleLength: { $round: ['$avgTitleLength', 2] },
                                avgDescriptionLength: { $round: ['$avgDescriptionLength', 2] },
                                totalDescriptionChars: 1,
                                oldestCreatedAt: 1,
                                newestCreatedAt: 1,
                            },
                        },
                    ],
                    byCategory: [
                        {
                            $group: {
                                _id: '$category',
                                count: { $sum: 1 },
                                avgTitleLength: { $avg: { $strLenCP: { $ifNull: ['$title', ''] } } },
                                avgDescriptionLength: { $avg: { $strLenCP: { $ifNull: ['$description', ''] } } },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                category: '$_id',
                                count: 1,
                                avgTitleLength: { $round: ['$avgTitleLength', 2] },
                                avgDescriptionLength: { $round: ['$avgDescriptionLength', 2] },
                            },
                        },
                        { $sort: { count: -1, category: 1 } },
                    ],
                },
            },
        ];

        const [result] = await Item.collection.aggregate(pipeline).toArray();

        const overview = result?.overview?.[0] || {
            totalItems: 0,
            uniqueCategoriesCount: 0,
            uniqueCategories: [],
            avgTitleLength: 0,
            avgDescriptionLength: 0,
            totalDescriptionChars: 0,
            oldestCreatedAt: null,
            newestCreatedAt: null,
        };

        res.status(200).json({
            filter: matchStage,
            overview,
            byCategory: result?.byCategory || [],
        });
    } catch (err) {
        next(err);
    }
};