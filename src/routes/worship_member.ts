import { Hono } from 'hono'
import { createDb, member, worship_role, eq } from '../lib/db'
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
  const members = await db
    .select({
      id: member.id,
      name: member.name,
      role_id: member.role_id,
      role_name: worship_role.name,
    })
    .from(member)
    .leftJoin(worship_role, eq(member.role_id, worship_role.id))
  return c.json({ members })
})

// POST /api/worship-member → create a member
worshipMemberRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const { name, role_id } = await c.req.json<{ name?: string; role_id?: string }>()

  if (!name || !role_id) {
    return c.json({ error: 'name and role_id are required' }, 400)
  }

  const [created] = await db.insert(member).values({
    name,
    role_id: role_id as any, // role_id is text in schema; ids are numeric
  }).returning()

  return c.json({ member: created }, 201)
})

// GET /api/worship-member/:id → get member by ID (with role name)
worshipMemberRoute.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const [m] = await db
    .select({
      id: member.id,
      name: member.name,
      role_id: member.role_id,
      role_name: worship_role.name,
    })
    .from(member)
    .leftJoin(worship_role, eq(member.role_id, worship_role.id))
    .where(eq(member.id, id))
  if (!m) return c.json({ error: 'Member not found' }, 404)
  return c.json({ member: m })
})

// PUT /api/worship-member/:id → update a member
worshipMemberRoute.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)
  const body = await c.req.json<{ name?: string; role_id?: string }>()

  const [existing] = await db.select().from(member).where(eq(member.id, id))
  if (!existing) return c.json({ error: 'Member not found' }, 404)

  await db.update(member).set({
    ...(body.name !== undefined ? { name: body.name } : {}),
    ...(body.role_id !== undefined ? { role_id: body.role_id as any } : {}),
  }).where(eq(member.id, id))

  const [updated] = await db
    .select({
      id: member.id,
      name: member.name,
      role_id: member.role_id,
      role_name: worship_role.name,
    })
    .from(member)
    .leftJoin(worship_role, eq(member.role_id, worship_role.id))
    .where(eq(member.id, id))
  return c.json({ member: updated })
})

// DELETE /api/worship-member/:id → delete a member
worshipMemberRoute.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10)
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400)
  const db = createDb(c.env)

  const [existing] = await db.select().from(member).where(eq(member.id, id))
  if (!existing) return c.json({ error: 'Member not found' }, 404)

  await db.delete(member).where(eq(member.id, id))
  return c.json({ success: true })
})
