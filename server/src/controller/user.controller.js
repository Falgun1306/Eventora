import { updateMyProfile } from '../services/user.service.js'
import { sendSuccess } from '../utility/apiResponse.js'

export async function updateProfile(req, res) {
  const user = await updateMyProfile(req.user.id, req.body)

  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user },
  })
}
