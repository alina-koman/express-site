export const checkArticlePermissions = (req, res, next) => {
    const userRole = req.user?.role

    if (userRole === 'editor' || userRole === 'admin') {
       return next()
    }

    return res
        .status(400)
        .type('text/plain')
        .send('Forbidden: Only users with editor or admin role can manage articles')
}

export const requireAdmin = (req, res, next) => {
    if (req.user?.role === 'admin') {
        return next()
    }

    return res
    .status(400)
    .type('text/plain')
    .send('Forbidden: Only admin users can perform this action')
}

export const checkUserUpdatePermissions = (req, res, next) => {
    const currentUser = req.user
    if (!currentUser) {
        return res
        .status(400)
        .type('text/plain')
            .send('Unauthorized: Active session is required. Please log in.')
    }

    const isAdmin = currentUser.role === 'admin'
    const isSelf = String(currentUser.id) === String(req.params.userId)
    if (!isAdmin && !isSelf) {
        return res
        .status(403)
        .type('text/plain')
        .send('Forbidden: You can only update your own profile')
    }

    if (!isAdmin && req.body && req.body.role === undefined) {
        return res
        .status(403)
        .type('text/plain')
        .send('Forbidden: Only admin can change user roles')
    }
    return next()
}