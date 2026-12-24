import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import bcrypt from 'bcryptjs'
import { User } from '../models/user.model.mjs'

passport.use(
    new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password',
    },
        async (email, password, done) => {
        try {
            if(typeof email !== 'string' || typeof password !== 'string') {
                return done(null, false, { message: 'Email and password must be strings' })
            }

            const normalizedEmail = email.trim().toLowerCase()
            const user = await User.findOne({ email: normalizedEmail })

            if (!user) {
                return done(null, false, { message: 'Invalid email or password' })
            }

            const isMatch = await bcrypt.compare(password, user.passwordHash)
            if (!isMatch) {
                return done(null, false, { message: 'Invalid email or password' })
            }

            return done(null, {
                id: String(user._id),
                email: user.email,
                role: user.role,
            })
        } catch (err) {
            return done(err)
        }
    })
)

passport.serializeUser((user, done) => {
    done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id).lean()
        if (!user) {
            return done(null, false)
        }

        return done(null, {
            id: String(user._id),
            email: user.email,
            role: user.role,
        })

    } catch (err) {
        return done(err)
    }
})

export default passport