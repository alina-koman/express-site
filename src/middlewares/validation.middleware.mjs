const EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const ALLOWED_ROLES = new Set(['user', 'editor', 'admin']);

export const validationMiddleware = (req, res, next) => {
    const { email, name, password, role } = req.body || {};

    if (req.method === 'POST') {
        const rawEmail = typeof email === 'string' && email.trim() !== '' ? email.trim() : name;
        if (typeof rawEmail !== 'string' || !EMAIL_REGEX.test(rawEmail.trim())) {
            return res.status(400).type('text/plain').send('Bad Request: Valid email is required');
        }

        if (password !== undefined && (typeof password !== 'string' || password.trim().length < 6)) {
            return res
                .status(400)
                .type('text/plain')
                .send('Bad Request: Password must be at least 6 characters long');
        }

        if (role !== undefined && !ALLOWED_ROLES.has(role)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid role');
        }

        return next();
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
        const rawEmail = email !== undefined ? email : name;
        const hasEmail = rawEmail !== undefined;
        const hasRole = role !== undefined;

        if (!hasEmail && !hasRole) {
            return res.status(400).type('text/plain').send('Bad Request: Provide email or role to update');
        }

        if (hasEmail && (typeof rawEmail !== 'string' || !EMAIL_REGEX.test(rawEmail.trim()))) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid email format');
        }

        if (hasRole && !ALLOWED_ROLES.has(role)) {
            return res.status(400).type('text/plain').send('Bad Request: Invalid role');
        }

        return next();
    }

    return next();
};

export const validateArticleData = (req, res, next) => {
    const { title } = req.body || {};

    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 200) {
        return res
            .status(400)
            .type('text/plain')
            .send('Bad Request: Title must be a string between 3 and 200 characters');
    }

    return next();
};