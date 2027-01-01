import cookieParser from 'cookie-parser'
import express from 'express'
import cors from 'cors'
import { allowedOrigins } from './config/env.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { requestId } from './middlewares/requestId.js'
import { authRouter } from './routes/auth.routes.js'
import { healthRouter } from './routes/health.routes.js'
import { userRouter } from './routes/user.routes.js'
import { eventRouter } from './routes/event.routes.js'
import { bookingRouter } from './routes/booking.routes.js'
import { adminRouter } from './routes/admin.routes.js'
import { organizerRouter } from './routes/organizer.routes.js'

export const app = express()

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true)
            }
            return callback(null, false)
        },
        credentials: true,
    })
);

app.use(requestId)
app.use(express.json())
app.use(cookieParser())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/users', userRouter)
app.use('/api/events', eventRouter)
app.use('/api/bookings', bookingRouter)
app.use('/api/admin', adminRouter)
app.use('/api/organizer', organizerRouter)



app.use(notFoundHandler)
app.use(errorHandler)