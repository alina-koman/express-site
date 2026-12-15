import jwt from 'jsonwebtoken'

export const authenticateJwt = (req, res, next) => {
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).send('Access denied. No token provided in cookies.')
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (err) {
        return res.status(401).send('Unauthorized: Invalid or expired token.');
    }
}