import { Hono, type Context } from 'hono'
import {
  createDb,
  worship_team_member,
  worship_member,
  worship_team,
  worship_role,
  eq,
  and,
  like,
} from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipTeamMemberRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

worshipTeamMemberRoute.use('*', authMiddleware)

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

function selectTeamMemberWithNames(db: ReturnType<typeof createDb>) {
  return db.select({
    id: worship_team_member.id,
    worship_team_id: worship_team_member.worship_team_id,
    member_id: worship_team_member.member_id,
    role_id: worship_team_member.role_id,
    member_name: worship_member.name,
    team_name: worship_team.name,
    role_name: worship_role.name,
  })
}


// GET /api/worship-team-member → list all active worship team members
worshipTeamMemberRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const team_id = c.req.query('team_id')
  const member_name = c.req.query('member_name')
  const role_name = c.req.query('role_name')

  const conditions = [
    eq(worship_team_member.active_ind, 1),
    eq(worship_member.active_ind, 1),
    eq(worship_team.active_ind, 1),
  ]

  if (team_id) {
    const parsed = parseId(team_id)
    if (parsed !== null) {
      conditions.push(eq(worship_team.id, parsed))
    }
  }

  if (member_name) {
    conditions.push(like(worship_member.name, `%${member_name}%`))
  }

  if (role_name) {
    conditions.push(like(worship_role.name, `%${role_name}%`))
  }

  const teamMembers = await selectTeamMemberWithNames(db)
    .from(worship_team_member)
    .leftJoin(worship_member, eq(worship_team_member.member_id, worship_member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(
      worship_role,
      and(eq(worship_team_member.role_id, worship_role.id), eq(worship_role.active_ind, 1))
    )
    .where(and(...conditions))
    .orderBy(worship_team.id, worship_team_member.id)
  return c.json({ worshipTeamMember: teamMembers })
})

// POST /api/worship-team-member → create a worship team member
worshipTeamMemberRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const body = await readJsonObject(c)

  if (body === null) {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const parseIdField = (value: unknown): string | null => {
    if (value === null || value === undefined) return null
    if (typeof value === 'number') {
      if (!Number.isInteger(value) || value <= 0) return null
      return String(value)
    }
    if (typeof value === 'string') {
      const trimmed = value.trim()
      return trimmed === '' ? null : trimmed
    }
    return null
  }

  const worship_team_id = parseIdField(body.team_id)
  const member_id = parseIdField(body.member_id)
  const role_id = parseIdField(body.role_id)

  if (worship_team_id === null) {
    return c.json({ error: 'worship_team_id is required' }, 400)
  }
  if (member_id === null) {
    return c.json({ error: 'member_id is required' }, 400)
  }

  const [created] = await db
    .insert(worship_team_member)
    .values({
      worship_team_id,
      member_id,
      role_id,
    })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create worship team member' }, 500)
  }

  return c.json({ worshipTeamMember: created }, 201)
})

// GET /api/worship-team-member/:id → get a worship team member by ID
worshipTeamMemberRoute.get('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team member ID' }, 400)

  const db = createDb(c.env)
  const [teamMember] = await selectTeamMemberWithNames(db)
    .from(worship_team_member)
    .leftJoin(worship_member, eq(worship_team_member.member_id, worship_member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(
      worship_role,
      and(eq(worship_team_member.role_id, worship_role.id), eq(worship_role.active_ind, 1))
    )
    .where(
      and(
        eq(worship_team_member.active_ind, 1),
        eq(worship_member.active_ind, 1),
        eq(worship_team.active_ind, 1),
        eq(worship_team_member.id, id)
      )
    )

  if (!teamMember) return c.json({ error: 'Worship team member not found' }, 404)
  return c.json({ worshipTeamMember: teamMember })
})

// PUT /api/worship-team-member/:id → partial update (worship_team_id, member_id, and/or role_id)
worshipTeamMemberRoute.put('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team member ID' }, 400)

  const body = await readJsonObject(c)
  if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

  const updates: {
    worship_team_id?: string
    member_id?: string
    role_id?: string | null
  } = {}

  const parseIdField = (value: unknown): string | null => {
    if (value === null || value === undefined) return null
    if (typeof value === 'number') {
      if (!Number.isInteger(value) || value <= 0) return null
      return String(value)
    }
    if (typeof value === 'string') {
      const trimmed = value.trim()
      return trimmed === '' ? null : trimmed
    }
    return null
  }

  if (body.worship_team_id !== undefined) {
    const v = parseIdField(body.worship_team_id)
    if (v === null) {
      return c.json({ error: 'worship_team_id must be a non-empty string or positive integer' }, 400)
    }
    updates.worship_team_id = v
  }
  if (body.member_id !== undefined) {
    const v = parseIdField(body.member_id)
    if (v === null) {
      return c.json({ error: 'member_id must be a non-empty string or positive integer' }, 400)
    }
    updates.member_id = v
  }
  if (body.role_id !== undefined) {
    updates.role_id = parseIdField(body.role_id)
  }

  if (Object.keys(updates).length === 0) {
    return c.json(
      {
        error:
          'No fields to update (provide worship_team_id, member_id, and/or role_id)',
      },
      400,
    )
  }

  const db = createDb(c.env)
  const [existing] = await db
    .select()
    .from(worship_team_member)
    .where(eq(worship_team_member.id, id))
  if (!existing) return c.json({ error: 'Worship team member not found' }, 404)

  await db.update(worship_team_member).set(updates).where(eq(worship_team_member.id, id))

  const [updated] = await selectTeamMemberWithNames(db)
    .from(worship_team_member)
    .leftJoin(worship_member, eq(worship_team_member.member_id, worship_member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(
      worship_role,
      and(eq(worship_team_member.role_id, worship_role.id), eq(worship_role.active_ind, 1))
    )
    .where(
      and(
        eq(worship_team_member.active_ind, 1),
        eq(worship_member.active_ind, 1),
        eq(worship_team.active_ind, 1),
        eq(worship_team_member.id, id)
      )
    )
  return c.json({ worshipTeamMember: updated })
})



// DELETE /api/worship-team-member/:id → soft-delete a worship team member (active_ind = 0)
worshipTeamMemberRoute.delete('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team member ID' }, 400)

  const db = createDb(c.env)
  const [existing] = await db
    .select()
    .from(worship_team_member)
    .where(and(eq(worship_team_member.active_ind, 1), eq(worship_team_member.id, id)))
  if (!existing) return c.json({ error: 'Worship team member not found' }, 404)

  await db.update(worship_team_member).set({ active_ind: 0 }).where(eq(worship_team_member.id, id))
  return c.json({ success: true })
})
