import { isProduction } from '../config/env.js'
import { ApiError } from '../utility/apiError.js'
import { sendError } from '../utility/apiResponse.js'

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'))
}

export function errorHandler(err, req, res, _next) {
  let statusCode = 500
  let message = 'Internal server error'
  let code = 'INTERNAL_SERVER_ERROR'
  let details

  if (err instanceof ApiError) {
    statusCode = err.statusCode
    message = err.message
    code = err.code
    details = err.details
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON payload'
    code = 'INVALID_JSON'
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Authentication token has expired'
    code = 'TOKEN_EXPIRED'
  } else if (err?.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid authentication token'
    code = 'INVALID_TOKEN'
  } else if (err?.code === '23505') {
    statusCode = 409
    message = 'A record with the provided value already exists'
    code = 'CONFLICT'
  } else if (err?.code === '23503') {
    statusCode = 409
    message = 'Cannot delete record because it is referenced by other records'
    code = 'FOREIGN_KEY_CONFLICT'
  } else if (err?.code === '22P02') {
    statusCode = 400
    message = 'Invalid identifier format'
    code = 'INVALID_ID'
  } else if (err?.statusCode && err?.message) {
    statusCode = err.statusCode
    message = err.message
    code = err.code || code
  }

  if (statusCode >= 500) {
    console.error(`[${req.id || 'no-req-id'}]`, err)
    if (isProduction) {
      message = 'Internal server error'
      details = undefined
    }
  }

  return sendError(res, {
    statusCode,
    message,
    code,
    details,
    requestId: req.id,
  })
}
