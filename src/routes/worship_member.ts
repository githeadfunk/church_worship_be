import { Hono } from 'hono'
import { createDb, worship_member, worship_role, eq, and, like } from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipMemberRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

worshipMemberRoute.use('*', authMiddleware)

// GET /api/worship-member → list all members (with role name)
worshipMemberRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const name = c.req.query('name')
  const role_name = c.req.query('role_name')

  const conditions: ReturnType<typeof eq>[] = [eq(worship_member.active_ind, 1)]

  if (name) {
    conditions.push(like(worship_member.name, `%${name}%`))
  }

  if (role_name) {
    conditions.push(like(worship_role.name, `%${role_name}%`))
  }

  const members = await db
    .select({
      id: worship_member.id,
      name: worship_member.name,
      role_id: worship_member.role_id,
      role_name: worship_role.name,
    })
    .from(worship_member)
    .leftJoin(worship_role, eq(worship_member.role_id, worship_role.id))
    .where(and(...conditions))
  return c.json({ members })
})

// POST /api/worship-member → create a member
worshipMemberRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const { name, role_id } = await c.req.json<{ name?: string; role_id?: string }>()

  if (!name || name.trim() === '') {
    return c.json({ error: 'name is required' }, 400)
  }

  const [created] = await db.insert(worship_member).values({
    name: name.trim(),
    role_id: role_id ? String(role_id) : null,
  }).returning()

  return c.json({ worship_member: created }, 201)
})

// GET /api/worship-member/:id → get member by ID (with role name)
worshipMemberRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const [m] = await db
    .select({
      id: worship_member.id,
      name: worship_member.name,
      role_id: worship_member.role_id,
      role_name: worship_role.name,
    })
    .from(worship_member)
    .leftJoin(worship_role, eq(worship_member.role_id, worship_role.id))
    .where(and(eq(worship_member.active_ind, 1), eq(worship_member.id, id)))
  if (!m) return c.json({ error: 'Member not found' }, 404)
  return c.json({ worship_member: m })
})

// PUT /api/worship-member/:id → partial update (name and/or role_id)
worshipMemberRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const body = await c.req.json<{ name?: string; role_id?: string | number | null }>()

  const updates: { name?: string; role_id?: string | null } = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.role_id !== undefined) {
    updates.role_id = body.role_id === null ? null : String(body.role_id)
  }

  if (Object.keys(updates).length === 0) {
    return c.json({ error: 'No fields to update (provide name and/or role_id)' }, 400)
  }

  const [existing] = await db.select().from(worship_member).where(eq(worship_member.id, id))
  if (!existing) return c.json({ error: 'Member not found' }, 404)

  await db.update(worship_member).set(updates).where(eq(worship_member.id, id))

  const [updated] = await db
    .select({
      id: worship_member.id,
      name: worship_member.name,
      role_id: worship_member.role_id,
      role_name: worship_role.name,
    })
    .from(worship_member)
    .leftJoin(worship_role, eq(worship_member.role_id, worship_role.id))
    .where(eq(worship_member.id, id))
  return c.json({ worship_member: updated })
})

// DELETE /api/worship-member/:id → soft-delete a member (active_ind = 0)
worshipMemberRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)

  const [existing] = await db
    .select()
    .from(worship_member)
    .where(and(eq(worship_member.active_ind, 1), eq(worship_member.id, id)))
  if (!existing) return c.json({ error: 'Member not found' }, 404)

  await db.update(worship_member).set({ active_ind: 0 }).where(eq(worship_member.id, id))
  return c.json({ success: true })
})
