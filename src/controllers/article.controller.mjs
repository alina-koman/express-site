import mongoose from 'mongoose';
import { Article } from '../models/article.model.mjs';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getArticles = async (req, res, next) => {
    try {
        const docs = await Article.find().sort({ createdAt: -1 }).lean();
        const articlesList = docs.map((doc) => ({
            ...doc,
            id: String(doc._id),
        }));

        return res.status(200).render('articles/index.ejs', {
            title: 'Articles List',
            articles: articlesList,
            theme: req.cookies?.theme || 'light',
        });
    } catch (err) {
        next(err);
    }
};

export const createArticle = async (req, res, next) => {
    try {
        const { title } = req.body || {};
        const created = await Article.create({ title });

        return res.status(201).type('text/plain').send(`Article created with id ${created._id}`);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).type('text/plain').send(`Bad Request: ${err.message}`);
        }
        next(err);
    }
};

export const getArticleById = async (req, res, next) => {
    try {
        const { articleId } = req.params;
        if (!isValidObjectId(articleId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid article ID');
        }

        const doc = await Article.findById(articleId).lean();
        if (!doc) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(200).render('articles/show.ejs', {
            title: doc.title,
            article: {
                ...doc,
                id: String(doc._id),
            },
            theme: req.cookies?.theme || 'light',
        });
    } catch (err) {
        next(err);
    }
};

export const updateArticle = async (req, res, next) => {
    try {
        const { articleId } = req.params;
        if (!isValidObjectId(articleId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid article ID');
        }

        const { title } = req.body || {};
        const updated = await Article.findByIdAndUpdate(
            articleId,
            { $set: { title } },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(200).type('text/plain').send(`Article ${articleId} updated`);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).type('text/plain').send(`Bad Request: ${err.message}`);
        }
        next(err);
    }
};

export const deleteArticle = async (req, res, next) => {
    try {
        const { articleId } = req.params;
        if (!isValidObjectId(articleId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid article ID');
        }

        const deleted = await Article.findByIdAndDelete(articleId);
        if (!deleted) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(204).send();
    } catch (err) {
        next(err);
    }
};