import { Hono } from 'hono'
import { createDb, worship_role, eq, and } from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipRoleRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

worshipRoleRoute.use('*', authMiddleware)

// GET /api/worship-role → list all roles
worshipRoleRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const roles = await db.select().from(worship_role).where(eq(worship_role.active_ind, 1))
  return c.json({ roles })
})

// POST /api/worship-role → create a role
worshipRoleRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const { name } = await c.req.json<{ name?: string }>()
  if (!name) {
    return c.json({ error: 'name is required' }, 400)
  }
  const [created] = await db.insert(worship_role).values({ name }).returning()
  return c.json({ role: created }, 201)
})

// GET /api/worship-role/:id → get role by ID
worshipRoleRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const [role] = await db
    .select()
    .from(worship_role)
    .where(and(eq(worship_role.active_ind, 1), eq(worship_role.id, id)))
  if (!role) return c.json({ error: 'Role not found' }, 404)
  return c.json({ role })
})

// PUT /api/worship-role/:id → update a role
worshipRoleRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const { name } = await c.req.json<{ name?: string }>()
  
  const [existing] = await db.select().from(worship_role).where(eq(worship_role.id, id))
  if (!existing) return c.json({ error: 'Role not found' }, 404)
  
  await db.update(worship_role).set({ name }).where(eq(worship_role.id, id))
  const [updated] = await db.select().from(worship_role).where(eq(worship_role.id, id))
  return c.json({ role: updated })
})

// DELETE /api/worship-role/:id → soft-delete a role (active_ind = 0)
worshipRoleRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  
  const [existing] = await db
    .select()
    .from(worship_role)
    .where(and(eq(worship_role.active_ind, 1), eq(worship_role.id, id)))
  if (!existing) return c.json({ error: 'Role not found' }, 404)
  
  await db.update(worship_role).set({ active_ind: 0 }).where(eq(worship_role.id, id))
  return c.json({ success: true })
})
