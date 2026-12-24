export const isAuthenticated = (req, res, next) => {
    if (typeof req.isAuthenticated === 'function' && req.isAuthenticated()) {
        return next()
    }

    return res.status(401).type('text/plain').send('Unauthorized: Active session is required. Please log in.')
}