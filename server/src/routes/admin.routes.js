import { Router } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { createOrganizer, createUser, deleteOrganizer, deleteUser, getMyAdminProfile, getOrganizerById, getUserById, listOrganizers, listUsers, updateMyAdminProfile, updateOrganizer, updateOrganizerStatus, updateOrganizerVerification, updateUser, updateUserStatus } from "../controller/admin.controller.js";
import { validate } from "../middlewares/validate.js";
import { createOrganizerSchema, createUserSchema, idParamSchema, listOrganizersQuerySchema, listUsersQuerySchema, updateAdminSelfSchema, updateOrganizerSchema, updateOrganizerVerificationSchema, updateStatusSchema, updateUserSchema } from "../validators/admin.validator.js";
import { auth } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";


export const adminRouter = Router();

adminRouter.use(auth, authorize('ADMIN'));

adminRouter.get('/me', asyncHandler(getMyAdminProfile))
adminRouter.patch('/me', validate(updateAdminSelfSchema), asyncHandler(updateMyAdminProfile))

adminRouter.get('/users', validate(listUsersQuerySchema), asyncHandler(listUsers))
adminRouter.post('/user', validate(createUserSchema), asyncHandler(createUser))
adminRouter.get('/user/:id', validate(idParamSchema), asyncHandler(getUserById))
adminRouter.patch('/user/:id', validate(updateUserSchema), asyncHandler(updateUser))
adminRouter.patch('/user/:id/status', validate(updateStatusSchema), asyncHandler(updateUserStatus))
adminRouter.delete('/user/:id', validate(idParamSchema), asyncHandler(deleteUser))

adminRouter.get('/organizers', validate(listOrganizersQuerySchema), asyncHandler(listOrganizers))
adminRouter.post('/organizer', validate(createOrganizerSchema), asyncHandler(createOrganizer))
adminRouter.get('/organizer/:id', validate(idParamSchema), asyncHandler(getOrganizerById))
adminRouter.patch('/organizer/:id', validate(updateOrganizerSchema), asyncHandler(updateOrganizer))
adminRouter.patch('/organizer/:id/status', validate(updateStatusSchema), asyncHandler(updateOrganizerStatus))
adminRouter.patch('/organizer/:id/verify', validate(updateOrganizerVerificationSchema), asyncHandler(updateOrganizerVerification))
adminRouter.delete('/organizer/:id', validate(idParamSchema), asyncHandler(deleteOrganizer))
