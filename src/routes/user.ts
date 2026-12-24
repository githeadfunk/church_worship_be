/**
 * CRUD routes for the "user" resource.
 *
 * All routes require a valid Auth0 JWT.
 *
 * Routes:
 *   GET    /api/user        → list all active users
 *   POST   /api/user        → create a new user (auth0_sub required, full_name, member_id optional)
 *   GET    /api/user/:id    → get a user by ID
 *   PUT    /api/user/:id    → update a user
 *   DELETE /api/user/:id    → soft-delete a user (sets active_ind = 0)
 */
import { Hono } from 'hono'
import { createDb, user, eq, and } from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const userRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

/* ------------------------------------------------------------------ */
/* Authentication is required for every user route                      */
/* ------------------------------------------------------------------ */
userRoute.use('*', authMiddleware)

/* ------------------------------------------------------------------ */
/* GET    /api/user        → list all active users                      */
/* ------------------------------------------------------------------ */
userRoute.get('/', async (c) => {
  const db = createDb(c.env)

  const rows = await db
    .select()
    .from(user)
    .where(eq(user.active_ind, 1))

  return c.json({ users: rows })
})

/* ------------------------------------------------------------------ */
/* POST   /api/user        → create a new user                          */
/* ------------------------------------------------------------------ */
userRoute.post('/', async (c) => {
  const db = createDb(c.env)

  const body = await c.req.json<{
    full_name?: string | null
    auth0_sub?: string
    member_id?: string | null
  }>()
  const { full_name, auth0_sub, member_id } = body

  if (!auth0_sub) {
    return c.json({ error: 'auth0_sub is required' }, 400)
  }

  const [created] = await db
    .insert(user)
    .values({
      full_name: full_name ?? null,
      auth0_sub,
      member_id: member_id ?? null,
    })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create user' }, 500)
  }

  return c.json({ user: created }, 201)
})

/* ------------------------------------------------------------------ */
/* GET    /api/user/auth0/:auth0_sub → get a user by Auth0 subject      */
/* ------------------------------------------------------------------ */
userRoute.get('/auth0/:auth0_sub', async (c) => {
  const auth0Sub = decodeURIComponent(c.req.param('auth0_sub'))
  const db = createDb(c.env)

  const result = await db
    .select()
    .from(user)
    .where(eq(user.auth0_sub, auth0Sub))

  if (result.length === 0) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json({ user: result[0] })
})

/* ------------------------------------------------------------------ */
/* GET    /api/user/:id    → get a user by ID                           */
/* ------------------------------------------------------------------ */
userRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }
  const db = createDb(c.env)

  const result = await db
    .select()
    .from(user)
    .where(and(eq(user.active_ind, 1), eq(user.id, id)))

  if (result.length === 0) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json({ user: result[0] })
})

/* ------------------------------------------------------------------ */
/* PUT    /api/user/:id    → update a user                             */
/* ------------------------------------------------------------------ */
userRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db.select().from(user).where(eq(user.id, id))

  if (existing.length === 0) {
    return c.json({ error: 'User not found' }, 404)
  }

  const body = await c.req.json<{
    full_name?: string | null
    auth0_sub?: string
    member_id?: string | null
    active_ind?: number
  }>()

  await db
    .update(user)
    .set({
      ...(body.full_name !== undefined ? { full_name: body.full_name } : {}),
      ...(body.auth0_sub !== undefined ? { auth0_sub: body.auth0_sub } : {}),
      ...(body.member_id !== undefined ? { member_id: body.member_id } : {}),
      ...(body.active_ind !== undefined ? { active_ind: body.active_ind } : {}),
    })
    .where(eq(user.id, id))

  const updated = await db.select().from(user).where(eq(user.id, id))

  return c.json({ user: updated[0] })
})

/* ------------------------------------------------------------------ */
/* DELETE /api/user/:id    → soft-delete a user (active_ind = 0)       */
/* ------------------------------------------------------------------ */
userRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }
  const db = createDb(c.env)

  const existing = await db
    .select()
    .from(user)
    .where(and(eq(user.active_ind, 1), eq(user.id, id)))

  if (existing.length === 0) {
    return c.json({ error: 'User not found' }, 404)
  }

  await db.update(user).set({ active_ind: 0 }).where(eq(user.id, id))

  return c.json({ success: true })
})