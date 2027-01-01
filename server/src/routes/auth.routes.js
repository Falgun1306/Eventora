import { Router } from 'express'
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  register,
  resetPassword,
  verifyEmail,
} from '../controller/auth.controller.js'
import { auth } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator.js'

export const authRouter = Router()

authRouter.post('/register', validate(registerSchema), register)
authRouter.post('/login', validate(loginSchema), login)
authRouter.post('/logout', auth, logout)
authRouter.get('/me', auth, me)
// authRouter.post('/verify-email', validate(verifyEmailSchema), asyncHandler(verifyEmail))
authRouter.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
authRouter.post('/reset-password', validate(resetPasswordSchema), resetPassword)
authRouter.patch('/change-password', auth, validate(changePasswordSchema), changePassword)


