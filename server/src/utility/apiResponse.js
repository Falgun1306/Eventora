export function sendSuccess(res, { statusCode = 200, message = 'Success', data = null, meta } = {}) {
  const payload = {
    success: true,
    message,
    data,
  }
  if (meta !== undefined) {
    payload.meta = meta
  }
  return res.status(statusCode).json(payload)
}

export function sendError(
  res,
  { statusCode = 500, message = 'Internal server error', code = 'INTERNAL_SERVER_ERROR', details, requestId } = {},
) {
  const error = { code }
  if (details !== undefined) {
    error.details = details
  }
  return res.status(statusCode).json({
    success: false,
    message,
    error,
    requestId: requestId || res.req?.id || null,
  })
}
