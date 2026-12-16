import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import bcrypt from 'bcryptjs'
import { authUsers } from '../models/user.model.mjs'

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
            const user = authUsers.get(normalizedEmail)

            if (!user) {
                return done(null, false, { message: 'Invalid email or password' })
            }

            const isMatch = await bcrypt.compare(password, user.passwordHash)
            if (!isMatch) {
                return done(null, false, { message: 'Invalid email or password' })
            }

            return done(null, user)
        } catch (err) {
            return done(err)
        }
    })
)

passport.serializeUser((user, done) => {
    done(null, user.email)
})

passport.deserializeUser((email, done) => {
    const user = authUsers.get(email)
    if (!user) {
        return done(null, false)
    }

    const { passwordHash,  ...safeUser } = user
    done(null, safeUser)
})

export default passport