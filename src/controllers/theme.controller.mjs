const ALLOWED_THEMES = ['light', 'dark'];
const ALLOWED_REDIRECTS = ['/users', '/articles', '/items', '/'];

export const setTheme = (req, res) => {
    const theme = req.body?.theme || req.query?.theme;

    if (!ALLOWED_THEMES.includes(theme)) {
        return res.status(400).send('Bad Request: Theme must be "light" or "dark"');
    }

    res.cookie('theme', theme, {
        maxAge: 1000 * 60 * 60 * 24 * 30,
        sameSite: 'lax',
    });

    if (req.is('application/json')) {
        return res.status(200).send(`Theme saved: ${theme}`);
    }

    const requestedRedirect = req.query?.redirect;
    const safeRedirect = ALLOWED_REDIRECTS.includes(requestedRedirect) ? requestedRedirect : '/users';

    return res.redirect(safeRedirect);
};