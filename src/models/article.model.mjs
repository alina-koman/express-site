import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters long'],
            maxlength: [200, 'Title cannot exceed 200 characters'],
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

const INITIAL_ARTICLES = [
    { title: 'Getting Started with Express' },
]

export const seedInitialArticles = async () => {
    const existingCount = await Article.estimatedDocumentCount()

    if (existingCount === 0) {
        await Article.insertMany(INITIAL_ARTICLES);
    }
};