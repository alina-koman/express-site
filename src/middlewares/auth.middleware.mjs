import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../controllers/auth.controller.mjs'

export const authenticateJwt = (req, res, next) => {
    const token = req.cookie?.token || ''

    if (!token) {
        return res.status(401).send('Access denied. No token provided in cookies.')
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET)
        req.user = decoded
        next()
    } catch (err) {
        return res.status(401).send('Unauthorized: Invalid or expired token.');
    }
}