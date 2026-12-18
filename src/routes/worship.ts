/**
 * CRUD routes for the "worship" resource.
 *
 * All routes require a valid Auth0 JWT.
 *
 * Routes:
 *   GET    /api/worship        → list all worship services
 *   POST   /api/worship        → create a new worship service
 *   GET    /api/worship/:id    → get a worship service by ID
 *   PUT    /api/worship/:id    → update a worship service
 *   DELETE /api/worship/:id    → delete a worship service
 */
import { Hono } from 'hono'
import { createDb, worship, eq } from '../lib/db'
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

  const worshipList = await db.select().from(worship)

  return c.json({ worship: worshipList })
})

/* ------------------------------------------------------------------ */
/* POST   /api/worship        → create a new worship service          */
/* ------------------------------------------------------------------ */
// worshipRoute.post('/', async (c) => {
//   const db = createDb(c.env)

//   const body = await c.req.json<{ name?: string; worship_date?: string }>()
//   const { name, worship_date } = body

//   if (!name || !worship_date) {
//     return c.json({ error: 'name and worship_date are required' }, 400)
//   }

//   const newWorship = { name, worship_date }
//   await db.insert(worship).values(newWorship)

//   // Get the last inserted rowid using raw D1 query (D1/SQLite compatible)
//   const lastInsertRow = await c.env.DB.prepare('SELECT last_insert_rowid() as id').first<{ id: number }>()
//   const createdId = lastInsertRow?.id

//   if (!createdId) {
//     return c.json({ error: 'Failed to create worship service' }, 500)
//   }

//   const created = await db.select().from(worship).where(eq(worship.id, createdId))

//   return c.json({ worship: created[0] }, 201)
// })

worshipRoute.post('/', async (c) => {
  const db = createDb(c.env)

  const body = await c.req.json<{ name?: string; worship_date?: string }>()
  const { name, worship_date } = body

  if (!name || !worship_date) {
    return c.json({ error: 'name and worship_date are required' }, 400)
  }

  const [created] = await db
    .insert(worship)
    .values({ name, worship_date })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create worship service' }, 500)
  }

  return c.json({ worship: created }, 201)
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

  const result = await db.select().from(worship).where(eq(worship.id, id))

  if (result.length === 0) {
    return c.json({ error: 'Worship service not found' }, 404)
  }

  return c.json({ worship: result[0] })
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

  const body = await c.req.json<{ name?: string; worship_date?: string }>()

  await db
    .update(worship)
    .set({
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.worship_date !== undefined ? { worship_date: body.worship_date } : {}),
    })
    .where(eq(worship.id, id))

  const updated = await db.select().from(worship).where(eq(worship.id, id))

  return c.json({ worship: updated[0] })
})

/* ------------------------------------------------------------------ */
/* DELETE /api/worship/:id    → delete a worship service              */
/* ------------------------------------------------------------------ */
worshipRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid worship service ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db.select().from(worship).where(eq(worship.id, id))

  if (existing.length === 0) {
    return c.json({ error: 'Worship service not found' }, 404)
  }

  await db.delete(worship).where(eq(worship.id, id))

  return c.json({ success: true })
})