/**
 * File upload route to Cloudflare R2.
 *
 * Expects a multipart/form-data request with a field named `file`.
 * Files are stored under `uploads/<userId>/<uuid>-<filename>` so each user's
 * objects are namespaced and cannot be listed or overwritten by other users.
 *
 * Route:
 *   POST /api/upload → upload a file to R2
 */
import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const uploadRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

/* ------------------------------------------------------------------ */
/* Authentication is required                                         */
/* ------------------------------------------------------------------ */
uploadRoute.use('*', authMiddleware)

/* ------------------------------------------------------------------ */
/* POST /api/upload → upload a file to R2                             */
/* ------------------------------------------------------------------ */
uploadRoute.post('/', async (c) => {
  const userId = c.get('userId')

  const formData = await c.req.parseBody()
  const upload = formData['file']

  if (!(upload instanceof File) || upload.size === 0) {
    return c.json(
      { error: 'No file provided. Send multipart/form-data with a "file" field.' },
      400,
    )
  }

  // Object key namespaced by user + UUID for uniqueness and isolation
  const key = `uploads/${userId}/${crypto.randomUUID()}-${upload.name}`

  await c.env.BUCKET.put(key, upload, {
    httpMetadata: {
      contentType: upload.type || 'application/octet-stream',
    },
  })

  return c.json(
    {
      message: 'File uploaded successfully',
      key,
      size: upload.size,
      contentType: upload.type,
    },
    201,
  )
})
