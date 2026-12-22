export const notFoundHandler = (req, res) => {
    res.status(404).type('text/plain').send('Not Found')
}

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof Error && err.status === 400 && 'body' in err) {
        return  res.status(400).json({ error: 'Bad Request: Malformed JSON payload' })
    }

    console.error(err.stack)
    res.status(500).send('Internal Server Error')
}