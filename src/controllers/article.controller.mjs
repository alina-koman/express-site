import crypto from 'crypto';
import { articles } from '../models/article.model.mjs'


export const getArticles = ('/', (req, res) => {
    const result = Array.from(articles.entries()).map(([id, data]) => ({
        id,
        ...data,
    }))
    res.status(200).render('articles/index.ejs', {articles: result})
})

export const createArticle = (req, res) => {
    const { title } = req.body || {}

    const id = crypto.randomUUID()
    const trimmedTitle = title.trim()
    articles.set(id, {'title': trimmedTitle})

    res.status(201).type('text/plain').send(`Article created: ${id} - ${trimmedTitle}`)
}

export const getArticleById = (req, res) => {
    const { articleId } = req.params

    if (!articles.has(articleId)) {
        return res.status(404).send('Not Found')
    }
    const article = { ...articles.get(articleId), id: articleId }
    res.status(200).render('articles/show.ejs', { article })
}

export const updateArticle = (req, res) => {
    const { articleId } = req.params
    const { title } = req.body || {}

    if (!articles.has(articleId)) {
        return res.status(404).send('Not Found')
    }

    const trimmedTitle = title.trim()
    articles.set(articleId, {'title': trimmedTitle})

    res.status(200).type('text/plain').send(`Article updated: ${articleId} - ${trimmedTitle}`)
}

export const deleteArticle = (req, res) => {
    const { articleId } = req.params

    if (!articles.has(articleId)) {
        return res.status(404).send('Not Found')
    }

    articles.delete(articleId)
    res.status(204).send()
}