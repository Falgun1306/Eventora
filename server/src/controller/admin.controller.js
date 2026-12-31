import {
  createOrganizer as createOrganizerService,
  createUser as createUserService,
  deleteOrganizer as deleteOrganizerService,
  deleteUser as deleteUserService,
  getAdminSelf,
  getOrganizerById as getOrganizerByIdService,
  getUserById as getUserByIdService,
  listOrganizers as listOrganizersService,
  listUsers as listUsersService,
  updateAdminSelf,
  updateOrganizer as updateOrganizerService,
  updateOrganizerStatus as updateOrganizerStatusService,
  updateOrganizerVerification as updateOrganizerVerificationService,
  updateUser as updateUserService,
  updateUserStatus as updateUserStatusService,
} from '../services/admin.service.js'
import { sendSuccess } from '../utility/apiResponse.js'

export async function getMyAdminProfile(req, res) {
  const admin = await getAdminSelf(req.user.id)

  return sendSuccess(res, {
    message: 'Admin profile fetched successfully',
    data: { user: admin },
  })
}

export async function updateMyAdminProfile(req, res) {
  const admin = await updateAdminSelf(req.user.id, req.validated.body)

  return sendSuccess(res, {
    message: 'Admin profile updated successfully',
    data: { user: admin },
  })
}

export async function listUsers(req, res) {
  const { items, meta } = await listUsersService(req.validated.query)

  return sendSuccess(res, {
    message: 'Users fetched successfully',
    data: items,
    meta,
  })
}

export async function getUserById(req, res) {
  const user = await getUserByIdService(req.validated.params.id)

  return sendSuccess(res, {
    message: 'User fetched successfully',
    data: { user },
  })
}

export async function createUser(req, res) {
  const user = await createUserService(req.validated.body)

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User created successfully',
    data: { user },
  })
}

export async function updateUser(req, res) {
  const user = await updateUserService(req.validated.params.id, req.validated.body)

  return sendSuccess(res, {
    message: 'User updated successfully',
    data: { user },
  })
}

export async function updateUserStatus(req, res) {
  const user = await updateUserStatusService(req.validated.params.id, req.validated.body.status)

  return sendSuccess(res, {
    message: 'User status updated successfully',
    data: { user },
  })
}

export async function deleteUser(req, res) {
  const user = await deleteUserService(req.validated.params.id)

  return sendSuccess(res, {
    message: 'User deleted successfully',
    data: { user },
  })
}

export async function listOrganizers(req, res) {
  const { items, meta } = await listOrganizersService(req.validated.query)

  return sendSuccess(res, {
    message: 'Organizers fetched successfully',
    data: items,
    meta,
  })
}

export async function getOrganizerById(req, res) {
  const organizer = await getOrganizerByIdService(req.validated.params.id)

  return sendSuccess(res, {
    message: 'Organizer fetched successfully',
    data: { organizer },
  })
}

export async function createOrganizer(req, res) {
  const organizer = await createOrganizerService(req.validated.body)

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Organizer created successfully',
    data: { organizer },
  })
}

export async function updateOrganizer(req, res) {
  const organizer = await updateOrganizerService(req.validated.params.id, req.validated.body)

  return sendSuccess(res, {
    message: 'Organizer updated successfully',
    data: { organizer },
  })
}

export async function updateOrganizerStatus(req, res) {
  const organizer = await updateOrganizerStatusService(
    req.validated.params.id,
    req.validated.body.status,
  )

  return sendSuccess(res, {
    message: 'Organizer status updated successfully',
    data: { organizer },
  })
}

export async function updateOrganizerVerification(req, res) {
  const organizer = await updateOrganizerVerificationService(
    req.validated.params.id,
    req.validated.body.isVerified,
  )

  return sendSuccess(res, {
    message: 'Organizer verification updated successfully',
    data: { organizer },
  })
}

export async function deleteOrganizer(req, res) {
  const organizer = await deleteOrganizerService(req.validated.params.id)

  return sendSuccess(res, {
    message: 'Organizer deleted successfully',
    data: { organizer },
  })
}