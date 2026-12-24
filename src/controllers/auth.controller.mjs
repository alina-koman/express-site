import bcrypt from 'bcryptjs';
import passport from '../config/passport.mjs';
import { User } from '../models/user.model.mjs';

const EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const ALLOWED_ROLES = new Set(['user', 'editor', 'admin']);

export const register = async (req, res, next) => {
    try {
        const { email, password, role, roleSecret } = req.body || {};

        if (typeof password !== 'string' || password.trim().length < 6) {
            return res.status(400).type('text/plain').send('Bad Request: Password must be a string with at least 6 characters');
        }

        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({ error: 'Bad Request: Invalid email format' });
        }

        let assignedRole = 'user';
        if (role && role !== 'user') {
            if (!ALLOWED_ROLES.has(role)) {
                return res.status(400).json({ error: 'Bad Request: Unsupported role' });
            }
            if (!process.env.ROLE_SECRET || roleSecret !== process.env.ROLE_SECRET) {
                return res.status(403).json({ error: 'Forbidden: Invalid roleSecret for privileged role' });
            }
            assignedRole = role;
        }

        const existingUser = await User.findOne({ email: normalizedEmail }).lean();
        if (existingUser) {
            return res.status(409).type('text/plain').send('Conflict: User with this email already exists');
        }

        const passwordHash = await bcrypt.hash(password, 10);

        let createUser
        try {
            createUser = await User.create({
                email: normalizedEmail,
                passwordHash,
                role: assignedRole,
            })
        } catch (createError) {
            if (createError.code === 11000) {
                return res.status(409).type('text/plain').send('Conflict: User with this email already exists');
            }
            if (createError.name === 'ValidationError') {
                return res.status(400).type('text/plain').send(`Bad Request: ${createError.message}`);
            }
            throw createError;
        }

        const sessionUser = {
            id: String(createUser._id),
            email: createUser.email,
            role: createUser.role,
        };

        // Ініціалізуємо сесію Passport одразу після реєстрації
        req.login(sessionUser, (err) => {
            if (err) {
                return next(err);
            }
            return res.status(201).type('text/plain').send(`User ${normalizedEmail} registered and logged in successfully`);
        });
    } catch (err) {
        next(err);
    }
};

export const login = (req, res, next) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || email.trim().length === 0) {
        return res.status(400).type('text/plain').send('Bad Request: Email is required');
    }

    if (typeof password !== 'string' || password.length === 0) {
        return res.status(400).type('text/plain').send('Bad Request: Password is required');
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).type('text/plain').send(`Unauthorized: ${info?.message || 'Invalid email or password'}`);
        }

        req.login(user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }
            return res.status(200).type('text/plain').send(`Logged in as ${user.email}`);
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
                return res.status(200).type('text/plain').send('Logged out successfully');
            });
        } else {
            res.clearCookie('connect.sid');
            return res.status(200).type('text/plain').send('Logged out successfully');
        }
    });
};

export const getProfile = (req, res) => {
    return res.status(200).type('text/plain').send(`Authenticated user: ${req.user.email} (role: ${req.user.role})`);
};

export const getProtected = (req, res) => {
    return res.status(200).type('text/plain').send(`Welcome to the protected route, ${req.user.email}!`);
};