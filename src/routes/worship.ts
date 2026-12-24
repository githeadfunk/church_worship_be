/**
 * CRUD routes for the "worship" resource.
 *
 * All routes require a valid Auth0 JWT.
 *
 * Routes:
 *   GET    /api/worship?month=N&year=YYYY   → list all worship services, optionally filtered by month (1-12) and/or year
 *   POST   /api/worship           → create a new worship service
 *   GET    /api/worship/:id       → get a worship service by ID
 *   PUT    /api/worship/:id       → update a worship service
 *   DELETE /api/worship/:id       → soft-delete a worship service (sets active_ind = 0)
 */
import { Hono } from 'hono'
import { createDb, worship, worship_song, worship_song_participant, song, worship_member, worship_role, eq, and, sql, song_upload_file } from '../lib/db'
import { type SQLWrapper } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

/* ------------------------------------------------------------------ */
/* Authentication is required for every worship route                 */
/* ------------------------------------------------------------------ */
worshipRoute.use('*', authMiddleware)

/* ------------------------------------------------------------------ */
/* GET    /api/worship        → list all worship services             */
/* ------------------------------------------------------------------ */
worshipRoute.get('/', async (c) => {
  const db = createDb(c.env)

  const monthParam = c.req.query('month')
  const yearParam = c.req.query('year')

  const conditions: SQLWrapper[] = [eq(worship.active_ind, 1)]

  if (monthParam !== undefined && monthParam !== '') {
    const month = parseInt(monthParam, 10)
    if (isNaN(month) || month < 1 || month > 12) {
      return c.json({ error: 'month must be a number between 1 and 12' }, 400)
    }
    conditions.push(
      sql`CAST(strftime('%m', ${worship.worship_date}) AS INTEGER) = ${month}`
    )
  }

  if (yearParam !== undefined && yearParam !== '') {
    const year = parseInt(yearParam, 10)
    if (isNaN(year) || year < 1000 || year > 9999) {
      return c.json({ error: 'year must be a valid 4-digit year' }, 400)
    }
    conditions.push(
      sql`CAST(strftime('%Y', ${worship.worship_date}) AS INTEGER) = ${year}`
    )
  }

  const worshipList = await db
    .select()
    .from(worship)
    .where(and(...conditions))
    .orderBy(worship.worship_date)

  return c.json({ worship: worshipList })
})

worshipRoute.post('/', async (c) => {
  const db = createDb(c.env)

  const body = await c.req.json<{
    name?: string
    worship_date?: string
    location?: string
    note?: string | null
    songs?: Array<{
      song_id: number | string
      pattern?: string | null
      note?: string | null
      order?: number
      participants?: Array<{ member_id: number | string; role_id?: number | string | null }>
    }>
  }>()
  const { name, worship_date, location, note, songs } = body

  if (!name || !worship_date) {
    return c.json({ error: 'name and worship_date are required' }, 400)
  }

  const [created] = await db
    .insert(worship)
    .values({
      name,
      worship_date,
      location: location || null,
      note: note !== undefined ? (note === null || note === '' ? null : note) : null,
    })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create worship service' }, 500)
  }

  const createdSongs: any[] = []

  if (Array.isArray(songs)) {
    for (const s of songs) {
      const [createdSong] = await db
        .insert(worship_song)
        .values({
          worship_id: String(created.id),
          song_id: String(s.song_id),
          pattern: s.pattern ?? null,
          note: s.note ?? null,
          order: s.order ?? 0,
        })
        .returning()

      const participants: any[] = []
      if (Array.isArray(s.participants)) {
        for (const p of s.participants) {
          const [createdParticipant] = await db
            .insert(worship_song_participant)
            .values({
              worship_song_id: String(createdSong.id),
              member_id: String(p.member_id),
              role_id: p.role_id != null ? String(p.role_id) : null,
            })
            .returning()
          participants.push(createdParticipant)
        }
      }

      createdSongs.push({ ...createdSong, participants })
    }
  }

  return c.json({ worship: { ...created, songs: createdSongs } }, 201)
})

/* ------------------------------------------------------------------ */
/* GET    /api/worship/:id    → get a worship service by ID           */
/* ------------------------------------------------------------------ */
worshipRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid worship service ID' }, 400)
  }
  const db = createDb(c.env)

  const result = await db
    .select()
    .from(worship)
    .where(and(eq(worship.active_ind, 1), eq(worship.id, id)))

  if (result.length === 0) {
    return c.json({ error: 'Worship service not found' }, 404)
  }

  const worshipService = result[0]

  const songs = await db
    .select({
      id: worship_song.id,
      worship_id: worship_song.worship_id,
      song_id: worship_song.song_id,
      song_name: song.name,
      pattern: worship_song.pattern,
      note: worship_song.note,
      order: worship_song.order,
      active_ind: worship_song.active_ind,
    })
    .from(worship_song)
    .leftJoin(song, eq(worship_song.song_id, song.id))
    .where(eq(worship_song.worship_id, String(id)))
    .orderBy(worship_song.order)

  const songsWithParticipants = await Promise.all(
    songs.map(async (s) => {
      const participants = await db
        .select({
          id: worship_song_participant.id,
          worship_song_id: worship_song_participant.worship_song_id,
          member_id: worship_song_participant.member_id,
          member_name: worship_member.name,
          role_id: worship_song_participant.role_id,
          role_name: worship_role.name,
          active_ind: worship_song_participant.active_ind,
        })
        .from(worship_song_participant)
        .leftJoin(worship_member, eq(worship_song_participant.member_id, worship_member.id))
        .leftJoin(worship_role, eq(worship_song_participant.role_id, worship_role.id))
        .where(eq(worship_song_participant.worship_song_id, String(s.id)))
      const uploadFiles = await db
        .select()
        .from(song_upload_file)
        .where(and(eq(song_upload_file.song_id, String(s.song_id)), eq(song_upload_file.active_ind, 1)))
        .orderBy(song_upload_file.id)

      return { ...s, participants, upload_files: uploadFiles }
    })
  )

  return c.json({ worship: { ...worshipService, songs: songsWithParticipants } })
})

/* ------------------------------------------------------------------ */
/* PUT    /api/worship/:id    → update a worship service              */
/* ------------------------------------------------------------------ */
worshipRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid worship service ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db.select().from(worship).where(eq(worship.id, id))

  if (existing.length === 0) {
    return c.json({ error: 'Worship service not found' }, 404)
  }

  const body = await c.req.json<{
    name?: string
    worship_date?: string
    location?: string
    note?: string | null
    songs?: Array<{
      song_id: number | string
      pattern?: string | null
      note?: string | null
      order?: number
      participants?: Array<{ member_id: number | string; role_id?: number | string | null }>
    }>
  }>()

  const updateFields: Record<string, any> = {}
  if (body.name !== undefined) updateFields.name = body.name
  if (body.worship_date !== undefined) updateFields.worship_date = body.worship_date
  if (body.location !== undefined) updateFields.location = body.location === null || body.location === '' ? null : body.location
  if (body.note !== undefined) updateFields.note = body.note === null || body.note === '' ? null : body.note

  if (Object.keys(updateFields).length > 0) {
    await db.update(worship).set(updateFields).where(eq(worship.id, id))
  }

  // Hard delete all participants of all songs, then hard delete all songs
  const existingSongs = await db.select().from(worship_song).where(eq(worship_song.worship_id, String(id)))
  for (const s of existingSongs) {
    await db.delete(worship_song_participant).where(eq(worship_song_participant.worship_song_id, String(s.id))).run()
  }
  await db.delete(worship_song).where(eq(worship_song.worship_id, String(id))).run()

  // Recreate songs and participants based on payload
  const createdSongs: any[] = []
  if (Array.isArray(body.songs)) {
    for (const s of body.songs) {
      const [createdSong] = await db
        .insert(worship_song)
        .values({
          worship_id: String(id),
          song_id: String(s.song_id),
          pattern: s.pattern ?? null,
          note: s.note ?? null,
          order: s.order ?? 0,
        })
        .returning()

      const participants: any[] = []
      if (Array.isArray(s.participants)) {
        for (const p of s.participants) {
          const [createdParticipant] = await db
            .insert(worship_song_participant)
            .values({
              worship_song_id: String(createdSong.id),
              member_id: String(p.member_id),
              role_id: p.role_id != null ? String(p.role_id) : null,
            })
            .returning()
          participants.push(createdParticipant)
        }
      }

      createdSongs.push({ ...createdSong, participants })
    }
  }

  const updated = await db.select().from(worship).where(eq(worship.id, id))

  return c.json({ worship: updated[0], songs: createdSongs })
})

/* ------------------------------------------------------------------ */
/* DELETE /api/worship/:id    → soft-delete a worship service (active_ind = 0) */
/* ------------------------------------------------------------------ */
worshipRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid worship service ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db
    .select()
    .from(worship)
    .where(and(eq(worship.active_ind, 1), eq(worship.id, id)))

  if (existing.length === 0) {
    return c.json({ error: 'Worship service not found' }, 404)
  }

  await db.update(worship).set({ active_ind: 0 }).where(eq(worship.id, id))

  return c.json({ success: true })
})