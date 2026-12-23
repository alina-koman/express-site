import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            unique: true,
            lowercase: true,
            match: [/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/, 'Invalid email format'],
        },
        passwordHash: {
            type: String,
            required: [true, 'Password hash is required'],
        },
        role: {
            type: String,
            enum: ['user', 'editor', 'admin'],
            default: 'user',
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'users',
    }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);