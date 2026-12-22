/**
 * CRUD routes for the "song_upload_file" resource.
 *
 * All routes require a valid Auth0 JWT.
 */
import { Hono, type Context } from 'hono'
import { createDb, song, song_upload_file, eq, and } from '../lib/db'
import { type SQLWrapper } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const songUploadFileRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

songUploadFileRoute.use('*', authMiddleware)

function parseId(value: string): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

async function readJsonObject(c: Context): Promise<Record<string, unknown> | null> {
  try {
    const body = await c.req.json()
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return null
    }
    return body as Record<string, unknown>
  } catch {
    return null
  }
}

const parseIdField = (value: unknown): string | null => {
  if (value === null || value === undefined) return null
  if (typeof value === 'number') {
    if (!Number.isInteger(value) || value <= 0) return null
    return String(Math.floor(value))
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed === '') return null
    const num = Number(trimmed)
    if (isNaN(num) || !Number.isInteger(num) || num <= 0) return null
    return String(Math.floor(num))
  }
  return null
}

songUploadFileRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const songIdParam = c.req.query('song_id')
  const conditions: SQLWrapper[] = [eq(song_upload_file.active_ind, 1)]
  if (songIdParam !== undefined && songIdParam !== '') {
    const parsed = parseIdField(songIdParam)
    if (parsed !== null) conditions.push(eq(song_upload_file.song_id, parsed))
  }
  const songUploadFileList = await db.select().from(song_upload_file).where(and(...conditions)).orderBy(song_upload_file.id)
  return c.json({ song_upload_files: songUploadFileList })
})

songUploadFileRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const body = await readJsonObject(c)
  if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)
  const song_id = parseIdField(body.song_id)
  const file_key = typeof body.file_key === 'string' ? body.file_key.trim() : null
  const file_name = typeof body.file_name === 'string' ? body.file_name.trim() : null
  if (!song_id) return c.json({ error: 'song_id is required and must be a positive integer' }, 400)
  if (!file_key) return c.json({ error: 'file_key is required' }, 400)
  if (!file_name) return c.json({ error: 'file_name is required' }, 400)
  const songIdAsNumber = parseInt(song_id, 10)
  const [existingSong] = await db.select().from(song).where(and(eq(song.active_ind, 1), eq(song.id, songIdAsNumber)))
  if (!existingSong) return c.json({ error: 'Song not found or inactive' }, 404)
  const [created] = await db.insert(song_upload_file).values({ song_id, file_key, file_name, active_ind: 1 }).returning()
  if (!created) return c.json({ error: 'Failed to create song upload file' }, 500)
  return c.json({ song_upload_file: created }, 201)
})

songUploadFileRoute.get('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid song upload file ID' }, 400)
  const db = createDb(c.env)
  const result = await db.select().from(song_upload_file).where(and(eq(song_upload_file.active_ind, 1), eq(song_upload_file.id, id)))
  if (result.length === 0) return c.json({ error: 'Song upload file not found' }, 404)
  return c.json({ song_upload_file: result[0] })
})

songUploadFileRoute.put('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid song upload file ID' }, 400)
  const body = await readJsonObject(c)
  if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)
  const updates: { song_id?: string; file_key?: string; file_name?: string } = {}
  if (body.song_id !== undefined) {
    const v = parseIdField(body.song_id)
    if (v === null) return c.json({ error: 'song_id must be a positive integer' }, 400)
    updates.song_id = v
  }
  if (body.file_key !== undefined) {
    if (typeof body.file_key !== 'string' || body.file_key.trim() === '') return c.json({ error: 'file_key must be a non-empty string' }, 400)
    updates.file_key = body.file_key.trim()
  }
  if (body.file_name !== undefined) {
    if (typeof body.file_name !== 'string' || body.file_name.trim() === '') return c.json({ error: 'file_name must be a non-empty string' }, 400)
    updates.file_name = body.file_name.trim()
  }
  if (Object.keys(updates).length === 0) return c.json({ error: 'No fields to update' }, 400)
  const db = createDb(c.env)
  const [existing] = await db.select().from(song_upload_file).where(eq(song_upload_file.id, id))
  if (!existing) return c.json({ error: 'Song upload file not found' }, 404)
  await db.update(song_upload_file).set(updates).where(eq(song_upload_file.id, id))
  const [updated] = await db.select().from(song_upload_file).where(eq(song_upload_file.id, id))
  return c.json({ song_upload_file: updated })
})

songUploadFileRoute.delete('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid song upload file ID' }, 400)
  const db = createDb(c.env)
  const existing = await db.select().from(song_upload_file).where(and(eq(song_upload_file.active_ind, 1), eq(song_upload_file.id, id)))
  if (existing.length === 0) return c.json({ error: 'Song upload file not found' }, 404)
  await db.update(song_upload_file).set({ active_ind: 0 }).where(eq(song_upload_file.id, id))
  return c.json({ success: true })
})