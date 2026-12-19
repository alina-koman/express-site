import crypto from 'crypto'
import { users } from '../models/user.model.mjs'

export const getUsers = ('/', (req, res) => {
    const result = Array.from(users.entries()).map(([id, data]) => ({
        id,
        ...data,
    }))
    res.status(200).render('users/index.pug', {users: result})
})

export const createUser =(req, res) => {
    const { name } = req.body || {}
    const id = crypto.randomUUID()
    const trimmedName = name.trim()
    users.set(id, {'name': trimmedName})

    res.status(201).type('text/plain').send(`User created: ${id} - ${trimmedName}`)
}

export const getUserById = (req, res) => {
    const { userId } = req.params

    if (!users.has(userId)) {
        return res.status(404).send('Not Found')
    }

    const user = { ...users.get(userId), id: userId }
    res.status(200).render('users/show.pug', { user })
}

export const updateUser = (req, res) => {
    const { userId } = req.params
    const { name } = req.body || {}

    if (!users.has(userId)) {
        return res.status(404).send('Not Found')
    }

    const trimmedName = name.trim()
    users.set(userId, {'name': trimmedName})

    res.status(200).type('text/plain').send(`User updated: ${userId} - ${trimmedName}`)
}

export const deleteUser = (req, res) => {
    const { userId } = req.params

    if (!users.has(userId)) {
        return res.status(404).send('Not Found')
    }

    users.delete(userId)
    res.status(204).send()
}