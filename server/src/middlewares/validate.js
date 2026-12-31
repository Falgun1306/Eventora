import { ApiError } from '../utility/apiError.js'

function formatIssues(source, issues) {
  return issues.map((issue) => ({
    location: source,
    field: issue.path.join('.'),
    message: issue.message,
  }))
}

export function validate(schemas) {
  return function validateMiddleware(req, _res, next) {
    const details = []
    req.validated = {}

    for (const source of ['body', 'params', 'query']) {
      const schema = schemas[source]
      if (!schema) continue

      const result = schema.safeParse(req[source])
      if (!result.success) {
        details.push(...formatIssues(source, result.error.issues))
        continue
      }

      req.validated[source] = result.data
      if (source !== 'query') {
        req[source] = result.data
      }
    }

    if (details.length > 0) {
      return next(new ApiError(400, 'Validation failed', 'VALIDATION_ERROR', details))
    }
    return next()
  }
}
