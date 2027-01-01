import { Router } from "express";
import { createOrganizer, createUser, deleteOrganizer, deleteUser, getMyAdminProfile, getOrganizerById, getUserById, listOrganizers, listUsers, updateMyAdminProfile, updateOrganizer, updateOrganizerStatus, updateOrganizerVerification, updateUser, updateUserStatus } from "../controller/admin.controller.js";
import {
  approveAdminEvent,
  createAdminEvent,
  deleteAdminEvent,
  getAdminEventById,
  listAdminEvents,
  listCategories,
  listVenues,
  rejectAdminEvent,
  updateAdminEvent,
  updateAdminEventFeatured,
  updateAdminEventStatus,
} from "../controller/eventManage.controller.js";
import { validate } from "../middlewares/validate.js";
import { createOrganizerSchema, createUserSchema, idParamSchema, listOrganizersQuerySchema, listUsersQuerySchema, updateAdminSelfSchema, updateOrganizerSchema, updateOrganizerVerificationSchema, updateStatusSchema, updateUserSchema } from "../validators/admin.validator.js";
import {
  createAdminEventSchema,
  eventIdParamSchema,
  listManagedEventsQuerySchema,
  rejectEventSchema,
  updateAdminEventSchema,
  updateEventFeaturedSchema,
  updateEventStatusSchema,
} from "../validators/eventManage.validator.js";
import { auth } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";


export const adminRouter = Router();

adminRouter.use(auth, authorize('ADMIN'));

adminRouter.get('/me', getMyAdminProfile)
adminRouter.patch('/me', validate(updateAdminSelfSchema), updateMyAdminProfile)

adminRouter.get('/users', validate(listUsersQuerySchema), listUsers)
adminRouter.post('/users', validate(createUserSchema), createUser)
adminRouter.get('/users/:id', validate(idParamSchema), getUserById)
adminRouter.patch('/users/:id', validate(updateUserSchema), updateUser)
adminRouter.patch('/users/:id/status', validate(updateStatusSchema), updateUserStatus)
adminRouter.delete('/users/:id', validate(idParamSchema), deleteUser)

adminRouter.get('/organizers', validate(listOrganizersQuerySchema), listOrganizers)
adminRouter.post('/organizers', validate(createOrganizerSchema), createOrganizer)
adminRouter.get('/organizers/:id', validate(idParamSchema), getOrganizerById)
adminRouter.patch('/organizers/:id', validate(updateOrganizerSchema), updateOrganizer)
adminRouter.patch('/organizers/:id/status', validate(updateStatusSchema), updateOrganizerStatus)
adminRouter.patch('/organizers/:id/verification', validate(updateOrganizerVerificationSchema), updateOrganizerVerification)
adminRouter.delete('/organizers/:id', validate(idParamSchema), deleteOrganizer)

/* ------------------------------ Categories & Venues ----------------------- */
adminRouter.get('/categories', listCategories)
adminRouter.get('/venues', listVenues)

/* ------------------------------ Events CRUD & Approval -------------------- */
adminRouter.get('/events', validate(listManagedEventsQuerySchema), listAdminEvents)
adminRouter.post('/events', validate(createAdminEventSchema), createAdminEvent)
adminRouter.get('/events/:id', validate(eventIdParamSchema), getAdminEventById)
adminRouter.patch('/events/:id', validate(updateAdminEventSchema), updateAdminEvent)
adminRouter.patch('/events/:id/approve', validate(eventIdParamSchema), approveAdminEvent)
adminRouter.patch('/events/:id/reject', validate(rejectEventSchema), rejectAdminEvent)
adminRouter.patch('/events/:id/status', validate(updateEventStatusSchema), updateAdminEventStatus)
adminRouter.patch('/events/:id/featured', validate(updateEventFeaturedSchema), updateAdminEventFeatured)
adminRouter.delete('/events/:id', validate(eventIdParamSchema), deleteAdminEvent)
