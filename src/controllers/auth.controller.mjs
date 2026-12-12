import jwt from 'jsonwebtoken';
import { authUsers } from '../models/user.model.mjs';

export const JWT_SECRET = process.env.JWT_SECRET || 'super-jwt-secret-key-change-in-prod';

const COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60, // 1 година
};

export const register = (req, res) => {
    const { username, password, role = 'admin' } = req.body || {};

    if (!username || typeof username !== 'string' || !password || typeof password !== 'string') {
        return res.status(400).send('Bad Request: Username and password are required');
    }

    const normalizedUsername = username.trim();

    if (authUsers.has(normalizedUsername)) {
        return res.status(409).send('Conflict: User already exists');
    }

    const newUser = { username: normalizedUsername, password, role };
    authUsers.set(normalizedUsername, newUser);

    const token = jwt.sign(
        { username: newUser.username, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '1h' }
    );

    res.cookie('token', token, COOKIE_OPTIONS);
    return res.status(201).send(`User ${normalizedUsername} registered successfully`);
};

export const login = (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).send('Bad Request: Username and password are required');
    }

    const user = authUsers.get(username.trim());

    if (!user || user.password !== password) {
        return res.status(401).send('Unauthorized: Invalid username or password');
    }
basicAuth
    const token = jwt.sign(
        { username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '1h' }
    );

    res.cookie('token', token, COOKIE_OPTIONS);
    return res.status(200).send(`Logged in as ${user.username}`);
};

export const logout = (req, res) => {
    res.clearCookie('token');
    return res.status(200).send('Logged out successfully');
};