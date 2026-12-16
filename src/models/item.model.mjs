import mongoose, {model} from 'mongoose'

export const ItemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        category: {
            type: String,
            default: 'General',
            trim: true,
        },
    },
    {
        timestamps: true,
    }
)

export const Item = mongoose.model('Item', ItemSchema)

export const seedInitialItems = async () => {
    const count = await Item.countDocuments()

    if (count === 0) {
        await Item.insertMany([
            {
                title: 'Node.js & Express MVC',
                description: 'Модульна архітектура вебсервера з розділенням моделей, контролерів та маршрутів.',
                category: 'Backend',
            },
            {
                title: 'Passport.js Authentication',
                description: 'Сесійна автентифікація користувачів за допомогою локальної стратегії та express-session.',
                category: 'Security',
            },
            {
                title: 'MongoDB Atlas Cloud',
                description: 'Хмарна документо-орієнтована база даних, інтегрована через Mongoose ODM.',
                category: 'Database',
            }
        ])
        console.log('Initial items seeded to MongoDB Atlas')
    }
}