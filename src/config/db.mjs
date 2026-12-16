import mongoose from 'mongoose'

export const connectDB = async () => {
    const uri = process.env.MONGODB_URI

    if (!uri || uri.trim() === '' || uri.trim().toLowerCase() === 'null')  {
        throw new Error('Invalid or missing required environment variable: MONGODB_URI')
    }

    try {
        await mongoose.connect(uri)
        console.log('MongoDB Atlas connected successfully')
    } catch (err) {
        console.error('MongoDB Atlas connection error:', err.message)
        throw err
    }
}