import { Router } from 'express'
import { updateProfile } from '../controller/user.controller.js'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { auth } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { updateProfileSchema } from '../validators/user.validator.js'

export const userRouter = Router()

userRouter.patch('/me', auth, validate(updateProfileSchema), asyncHandler(updateProfile))