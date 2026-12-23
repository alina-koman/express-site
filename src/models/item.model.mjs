import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minLength: [2, 'Title must be at least 2 characters long'],
            maxLength: [150, 'Title cannot exceed 150 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
            maxLength: [2000, 'Description cannot exceed 2000 characters'],
        },
        category: {
            type: String,
            trim: true,
            default: 'General',
            minLength: [2, 'Title must be at least 2 characters long'],
            maxLength: [60, 'Title cannot exceed 60 characters'],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'items',
    }
);

itemSchema.index({ category: 1, createdAt: -1 });

export const Item = mongoose.models.Item || mongoose.model('Item', itemSchema);

const INITIAL_ITEMS = [
    {
        title: 'Node.js & Express MVC',
        description: 'Модульна архітектура вебсервера з розділенням на контролери, маршрути та представлення.',
        category: 'Backend',
    },
    {
        title: 'MongoDB Atlas Cloud',
        description: 'Підключення хмарної бази даних через Mongoose та рендеринг документів у PUG.',
        category: 'Database',
    },
    {
        title: 'Passport.js Authentication',
        description: 'Локальна стратегія автентифікації за email і паролем із сесіями в cookies.',
        category: 'Security',
    },
]

export const seedInitialItems = async () => {
    const existingCount = await Item.estimatedDocumentCount()

    if (existingCount === 0) {
        await Item.insertMany(INITIAL_ITEMS);
    }
};