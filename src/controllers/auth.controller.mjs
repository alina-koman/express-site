import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import passport from '../config/passport.mjs';
import { authUsers } from '../models/user.model.mjs';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const register = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
            return res.status(400).send('Bad Request: Valid email address is required');
        }

        if (typeof password !== 'string' || password.trim().length < 6) {
            return res.status(400).send('Bad Request: Password must be a string with at least 6 characters');
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (authUsers.has(normalizedEmail)) {
            return res.status(409).send('Conflict: User with this email already exists');
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Повторна перевірка після асинхронного хешування для захисту від race condition
        if (authUsers.has(normalizedEmail)) {
            return res.status(409).send('Conflict: User with this email already exists');
        }

        const newUser = {
            id: crypto.randomUUID(),
            email: normalizedEmail,
            passwordHash,
            role: 'user',
        };

        authUsers.set(normalizedEmail, newUser);

        // Ініціалізуємо сесію Passport одразу після реєстрації
        req.login(newUser, (err) => {
            if (err) {
                return next(err);
            }
            return res.status(201).send(`User ${normalizedEmail} registered and logged in successfully`);
        });
    } catch (err) {
        next(err);
    }
};

export const login = (req, res, next) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || email.trim().length === 0) {
        return res.status(400).send('Bad Request: Email is required');
    }

    if (typeof password !== 'string' || password.length === 0) {
        return res.status(400).send('Bad Request: Password is required');
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).send(`Unauthorized: ${info?.message || 'Invalid email or password'}`);
        }

        req.login(user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }
            return res.status(200).send(`Logged in as ${user.email}`);
        });
    })(req, res, next);
};

export const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        if (req.session) {
            req.session.destroy((destroyErr) => {
                if (destroyErr) {
                    return next(destroyErr);
                }
                res.clearCookie('connect.sid');
                return res.status(200).send('Logged out successfully');
            });
        } else {
            res.clearCookie('connect.sid');
            return res.status(200).send('Logged out successfully');
        }
    });
};

export const getProfile = (req, res) => {
    return res.status(200).send(`Authenticated user: ${req.user.email} (role: ${req.user.role})`);
};

export const getProtected = (req, res) => {
    return res.status(200).send(`Welcome to the protected route, ${req.user.email}!`);
};