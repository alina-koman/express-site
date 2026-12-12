const ALLOWED_THEMES = ['dark', 'light']

export const setTheme = (req, res) => {
    const theme = req.body?.theme || req.query?.theme

    if (!ALLOWED_THEMES.includes(theme)) {
        return res.status(400).send('Bad Request: Theme must be "light" or "dark"')
    }

    res.cookie('theme', theme, {
        maxAge: 1000 * 60 * 60 * 24 * 30,
        sameSite: 'lax',
    })

    if (req.is('application/json')) {
        return res.status(200).send(`Theme saved: ${theme}`)
    }

    const redirectTo = req.get('Referrer') || '/users'
    return res.redirect(redirectTo)
}