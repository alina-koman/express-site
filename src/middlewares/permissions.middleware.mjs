export const checkArticlePermissions = (req, res, next) => {
    if (req.method === 'GET') return next()

    const role = req.user?.role

    if (role !== 'admin' && role !== 'editor') {
        return res.status(403).send('Forbidden: You do not have permission to modify articles.')
    }

    next()
}