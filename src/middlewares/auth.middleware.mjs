import jwt from 'jsonwebtoken'

export const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return next()
    }

    return res.status(401).send('Unauthorized: Invalid or expired token.');
}