import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/user.model.mjs';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getUsers = async (req, res, next) => {
    try {
        const docs = await User.find()
            .select('-passwordHash')
            .sort({ createdAt: -1 })
            .lean();

        const usersList = docs.map((doc) => ({
            id: String(doc._id),
            name: doc.email,
            email: doc.email,
            role: doc.role,
        }));

        return res.status(200).render('users/index.pug', {
            title: 'Users List',
            users: usersList,
            theme: req.cookies?.theme || 'light',
        });
    } catch (err) {
        next(err);
    }
};

export const createUser = async (req, res, next) => {
    try {
        const { email, name, password, role } = req.body || {};
        const userEmail = typeof email === 'string' && email.trim() !== '' ? email.trim().toLowerCase() : name;

        if (!userEmail || typeof userEmail !== 'string') {
            return res.status(400).type('text/plain').send('Bad Request: Valid email is required');
        }

        const rawPassword = typeof password === 'string' && password.trim().length >= 6
            ? password
            : crypto.randomBytes(12).toString('hex');
        const passwordHash = await bcrypt.hash(rawPassword, 10);

        const created = await User.create({
            email: userEmail,
            passwordHash,
            role: ['user', 'editor', 'admin'].includes(role) ? role : 'user',
        });

        return res.status(201).type('text/plain').send(`User created with id ${created._id}`);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).type('text/plain').send('Conflict: User with this email already exists');
        }
        if (err.name === 'ValidationError') {
            return res.status(400).type('text/plain').send(`Bad Request: ${err.message}`);
        }
        next(err);
    }
};

export const getUserById = async (req, res, next) => {
    try {
        const { userId } = req.params;
        if (!isValidObjectId(userId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid user ID');
        }

        const doc = await User.findById(userId).select('-passwordHash').lean();
        if (!doc) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(200).render('users/show.pug', {
            title: doc.email,
            user: {
                id: String(doc._id),
                name: doc.email,
                email: doc.email,
                role: doc.role,
            },
            theme: req.cookies?.theme || 'light',
        });
    } catch (err) {
        next(err);
    }
};

export const updateUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        if (!isValidObjectId(userId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid user ID');
        }

        const { email, name, role } = req.body || {};
        const updates = {};

        const nextEmail = typeof email === 'string' && email.trim() !== '' ? email : name;
        if (typeof nextEmail === 'string' && nextEmail.trim() !== '') {
            updates.email = nextEmail.trim().toLowerCase();
        }
        if (typeof role === 'string' && role.trim() !== '') {
            updates.role = role.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).type('text/plain').send('Bad Request: Provide email or role to update');
        }

        const updated = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(200).type('text/plain').send(`User ${userId} updated`);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).type('text/plain').send('Conflict: User with this email already exists');
        }
        if (err.name === 'ValidationError') {
            return res.status(400).type('text/plain').send(`Bad Request: ${err.message}`);
        }
        next(err);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        if (!isValidObjectId(userId)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid user ID');
        }

        const deleted = await User.findByIdAndDelete(userId);
        if (!deleted) {
            return res.status(404).type('text/plain').send('Not Found');
        }

        return res.status(204).send();
    } catch (err) {
        next(err);
    }
};