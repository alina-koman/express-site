import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { authUsers } from '../models/user.model.mjs';

const COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60, // 1 година
};

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.trim() === '' || secret.trim().toLowerCase() === 'null') {
        throw new Error('JWT_SECRET environment variable is not configured');
    }
    return secret;
};

export const register = async (req, res, next) => {
    try {
        const { username, password } = req.body || {};

        if (typeof username !== 'string' || username.trim().length === 0) {
            return res.status(400).send('Bad Request: Username must be a non-empty string');
        }

        if (typeof password !== 'string' || password.trim().length < 6) {
            return res.status(400).send('Bad Request: Password must be a string with at least 6 characters');
        }

        const normalizedUsername = username.trim();

        if (authUsers.has(normalizedUsername)) {
            return res.status(409).send('Conflict: User already exists');
        }

        // Публічна реєстрація завжди призначає роль звичайного користувача
        const assignedRole = 'user';
        const passwordHash = await bcrypt.hash(password, 10);

        // Повторна перевірка після асинхронної операції для захисту від race condition
        if (authUsers.has(normalizedUsername)) {
            return res.status(409).send('Conflict: User already exists');
        }

        const newUser = {
            username: normalizedUsername,
            passwordHash,
            role: assignedRole,
        };
        authUsers.set(normalizedUsername, newUser);

        const token = jwt.sign(
            { username: newUser.username, role: newUser.role },
            getJwtSecret(),
            { expiresIn: '1h' }
        );

        res.cookie('token', token, COOKIE_OPTIONS);
        return res.status(201).send(`User ${normalizedUsername} registered successfully`);
    } catch (err) {
        next(err);
    }
};

export const login = async (req, res, next) => {
    try {
        const { username, password } = req.body || {};

        if (typeof username !== 'string' || username.trim().length === 0) {
            return res.status(400).send('Bad Request: Username must be a non-empty string');
        }

        if (typeof password !== 'string' || password.length === 0) {
            return res.status(400).send('Bad Request: Password is required');
        }

        const normalizedUsername = username.trim();
        const user = authUsers.get(normalizedUsername);

        if (!user) {
            return res.status(401).send('Unauthorized: Invalid username or password');
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).send('Unauthorized: Invalid username or password');
        }

        const token = jwt.sign(
            { username: user.username, role: user.role },
            getJwtSecret(),
            { expiresIn: '1h' }
        );

        res.cookie('token', token, COOKIE_OPTIONS);
        return res.status(200).send(`Logged in as ${user.username}`);
    } catch (err) {
        next(err);
    }
};

export const logout = (req, res) => {
    res.clearCookie('token', { httpOnly: true, sameSite: 'lax' });
    return res.status(200).send('Logged out successfully');
};

export const getProfile = (req, res) => {
    return res.status(200).send(`Authenticated user: ${req.user.username} (role: ${req.user.role})`);
};