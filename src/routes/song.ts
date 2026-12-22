/**
 * CRUD routes for the "song" resource.
 *
 * All routes require a valid Auth0 JWT.
 *
 * Routes:
 *   GET    /api/song?name=N  → list all active songs, optionally filtered by name (case-insensitive partial match)
 *   POST   /api/song        → create a new song (name, optional pattern)
 *   GET    /api/song/:id    → get a song by ID
 *   PUT    /api/song/:id    → update a song
 *   DELETE /api/song/:id    → soft-delete a song (sets active_ind = 0)
 */
import { Hono } from 'hono'
import { createDb, song, song_upload_file, eq, and, like } from '../lib/db'
import { type SQLWrapper } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const songRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

/* ------------------------------------------------------------------ */
/* Authentication is required for every song route                    */
/* ------------------------------------------------------------------ */
songRoute.use('*', authMiddleware)

/* ------------------------------------------------------------------ */
/* GET    /api/song        → list all active songs with upload files   */
/* ------------------------------------------------------------------ */
songRoute.get('/', async (c) => {
  const db = createDb(c.env)

  const nameParam = c.req.query('name')

  const conditions: SQLWrapper[] = [eq(song.active_ind, 1)]

  if (nameParam !== undefined && nameParam !== '') {
    conditions.push(like(song.name, `%${nameParam}%`))
  }

  const rows = await db
    .select({
      id: song.id,
      name: song.name,
      pattern: song.pattern,
      active_ind: song.active_ind,
      uploadFileId: song_upload_file.id,
      uploadFileSongId: song_upload_file.song_id,
      uploadFileKey: song_upload_file.file_key,
      uploadFileName: song_upload_file.file_name,
      uploadFileActiveInd: song_upload_file.active_ind,
    })
    .from(song)
    .leftJoin(
      song_upload_file,
      and(eq(song.id, song_upload_file.song_id), eq(song_upload_file.active_ind, 1))
    )
    .where(and(...conditions))
    .orderBy(song.name)

  // Group rows by song, collecting upload files into an array
  const songMap = new Map<number, any>()
  for (const row of rows) {
    const songId = row.id
    if (!songMap.has(songId)) {
      songMap.set(songId, {
        id: row.id,
        name: row.name,
        pattern: row.pattern,
        active_ind: row.active_ind,
        upload_files: [],
      })
    }
    const songEntry = songMap.get(songId)
    if (row.uploadFileId) {
      songEntry.upload_files.push({
        id: row.uploadFileId,
        song_id: row.uploadFileSongId,
        file_key: row.uploadFileKey,
        file_name: row.uploadFileName,
        active_ind: row.uploadFileActiveInd,
      })
    }
  }

  return c.json({ songs: Array.from(songMap.values()) })
})

/* ------------------------------------------------------------------ */
/* POST   /api/song        → create a new song                        */
/* ------------------------------------------------------------------ */
songRoute.post('/', async (c) => {
  const db = createDb(c.env)

  const body = await c.req.json<{ name?: string; pattern?: string | null }>()
  const { name, pattern } = body

  if (!name) {
    return c.json({ error: 'name is required' }, 400)
  }

  const [created] = await db
    .insert(song)
    .values({ name, pattern: pattern ?? null })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create song' }, 500)
  }

  return c.json({ song: created }, 201)
})

/* ------------------------------------------------------------------ */
/* GET    /api/song/:id    → get a song by ID                         */
/* ------------------------------------------------------------------ */
songRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid song ID' }, 400)
  }
  const db = createDb(c.env)

  const result = await db
    .select()
    .from(song)
    .where(and(eq(song.active_ind, 1), eq(song.id, id)))

  if (result.length === 0) {
    return c.json({ error: 'Song not found' }, 404)
  }

  return c.json({ song: result[0] })
})

/* ------------------------------------------------------------------ */
/* PUT    /api/song/:id    → update a song                            */
/* ------------------------------------------------------------------ */
songRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid song ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db.select().from(song).where(eq(song.id, id))

  if (existing.length === 0) {
    return c.json({ error: 'Song not found' }, 404)
  }

  const body = await c.req.json<{ name?: string; pattern?: string | null }>()

  await db
    .update(song)
    .set({
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.pattern !== undefined ? { pattern: body.pattern } : {}),
    })
    .where(eq(song.id, id))

  const updated = await db.select().from(song).where(eq(song.id, id))

  return c.json({ song: updated[0] })
})

/* ------------------------------------------------------------------ */
/* DELETE /api/song/:id    → soft-delete a song (active_ind = 0)      */
/* ------------------------------------------------------------------ */
songRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid song ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db
    .select()
    .from(song)
    .where(and(eq(song.active_ind, 1), eq(song.id, id)))

  if (existing.length === 0) {
    return c.json({ error: 'Song not found' }, 404)
  }

  await db.update(song).set({ active_ind: 0 }).where(eq(song.id, id))

  return c.json({ success: true })
})
