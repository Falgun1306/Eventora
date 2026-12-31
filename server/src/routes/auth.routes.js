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
import { asyncHandler } from '../middlewares/asyncHandler.js'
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

authRouter.post('/register', validate(registerSchema), asyncHandler(register))
authRouter.post('/login', validate(loginSchema), asyncHandler(login))
authRouter.post('/logout', auth, asyncHandler(logout))
authRouter.get('/me', auth, asyncHandler(me))
// authRouter.post('/verify-email', validate(verifyEmailSchema), asyncHandler(verifyEmail))
authRouter.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(forgotPassword))
authRouter.post('/reset-password', validate(resetPasswordSchema), asyncHandler(resetPassword))
authRouter.patch('/change-password', auth, validate(changePasswordSchema), asyncHandler(changePassword))


