/**
 * Authentication middleware.
 *
 * Extracts the Bearer token from the `Authorization` header, verifies it
 * against Auth0's JWKS, and stores the user `sub` in the request context via
 * `c.set('userId', ...)`. Downstream route handlers read it with `c.get('userId')`.
 *
 * Frontend contract (from your React + Auth0 app):
 *   Authorization: Bearer <access_token>
 */
import { createMiddleware } from 'hono/factory'
import { verifyAuth0Token } from '../lib/auth'
import type { Bindings, Variables } from '../types'

export const authMiddleware = createMiddleware<{
  Bindings: Bindings
  Variables: Variables
}>(async (c, next) => {
  const authHeader = c.req.header('authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Missing or invalid Authorization header' }, 401)
  }

  const token = authHeader.slice('Bearer '.length)

  try {
    const payload = await verifyAuth0Token(token, c.env)
    c.set('userId', payload.sub)
    await next()
  } catch {
    // Token expired, malformed, wrong issuer/audience, or invalid signature
    return c.json({ error: 'Invalid or expired token' }, 401)
  }
})
