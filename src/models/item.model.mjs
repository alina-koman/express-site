import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
        },
        category: {
            type: String,
            trim: true,
            default: 'General',
        },
    },
    {
        timestamps: true,
        collection: 'items',
    }
);

export const Item = mongoose.model('Item', itemSchema);

export const seedInitialItems = async () => {
    const metaCollection = mongoose.connection.db.collection('app_metadata');
    const seedMarker = await metaCollection.findOne({ _id: 'items_seeded' });

    if (seedMarker?.seeded) {
        return;
    }

    const count = await Item.estimatedDocumentCount();
    if (count === 0) {
        await Item.insertMany([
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
        ]);
    }

    await metaCollection.updateOne(
        { _id: 'items_seeded' },
        { $set: { seeded: true, seededAt: new Date() } },
        { upsert: true }
    );
};