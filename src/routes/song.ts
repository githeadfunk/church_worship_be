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
import { createDb, song, eq, and, like } from '../lib/db'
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
/* GET    /api/song        → list all active songs                    */
/* ------------------------------------------------------------------ */
songRoute.get('/', async (c) => {
  const db = createDb(c.env)

  const nameParam = c.req.query('name')

  const conditions: SQLWrapper[] = [eq(song.active_ind, 1)]

  if (nameParam !== undefined && nameParam !== '') {
    conditions.push(like(song.name, `%${nameParam}%`))
  }

  const songList = await db
    .select()
    .from(song)
    .where(and(...conditions))
    .orderBy(song.name)

  return c.json({ songs: songList })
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
