import crypto from 'node:crypto'

export function requestId(req, res, next) {
  const incoming = req.get('x-request-id')?.trim()
  req.id = incoming || `req_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`
  res.setHeader('X-Request-Id', req.id)
  next()
}