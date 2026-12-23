import mongoose from 'mongoose';
import {Item} from "./item.model.mjs";

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minLength: [3, 'Title must be at least 2 characters long'],
            maxLength: [2000, 'Title cannot exceed 150 characters'],
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'articles',
    }
);

export const Article = mongoose.models.Article || mongoose.model('Article', articleSchema);

export const INITIAL_ARTICLES = [
    { title: 'Getting Started with Express' },
]

export const seedInitialArticles = async () => {
    const existingCount = await Articles.estimatedDocumentCount()

    if (existingCount === 0) {
        await Articles.insertMany(INITIAL_ARTICLES);
    }
};