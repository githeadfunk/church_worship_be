import { Hono, type Context } from 'hono'
import {
  createDb,
  worship_team_member,
  member,
  worship_team,
  worship_role,
  eq,
  and,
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
    member_name: member.name,
    team_name: worship_team.name,
    role_name: worship_role.name,
  })
}

// GET /api/worship-team-member → list all active worship team members
worshipTeamMemberRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const teamMembers = await selectTeamMemberWithNames(db)
    .from(worship_team_member)
    .leftJoin(member, eq(worship_team_member.member_id, member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(worship_role, eq(worship_team_member.role_id, worship_role.id))
    .where(
      and(
        eq(worship_team_member.active_ind, 1),
        eq(member.active_ind, 1),
        eq(worship_team.active_ind, 1),
        eq(worship_role.active_ind, 1)
      )
    )
    .orderBy(worship_team_member.id)
  return c.json({ worshipTeamMember: teamMembers })
})

// POST /api/worship-team-member → create a worship team member
worshipTeamMemberRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const body = await readJsonObject(c)

  if (body === null) {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const worship_team_id = body.worship_team_id
  const member_id = body.member_id
  const role_id = body.role_id

  if (typeof worship_team_id !== 'string' || worship_team_id.trim() === '') {
    return c.json({ error: 'worship_team_id is required' }, 400)
  }
  if (typeof member_id !== 'string' || member_id.trim() === '') {
    return c.json({ error: 'member_id is required' }, 400)
  }
  if (role_id !== undefined && role_id !== null && typeof role_id !== 'string') {
    return c.json({ error: 'role_id must be a string' }, 400)
  }

  const [created] = await db
    .insert(worship_team_member)
    .values({
      worship_team_id: worship_team_id.trim(),
      member_id: member_id.trim(),
      role_id: role_id ?? null,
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
    .leftJoin(member, eq(worship_team_member.member_id, member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(worship_role, eq(worship_team_member.role_id, worship_role.id))
    .where(
      and(
        eq(worship_team_member.active_ind, 1),
        eq(member.active_ind, 1),
        eq(worship_team.active_ind, 1),
        eq(worship_role.active_ind, 1),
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

  if (body.worship_team_id !== undefined) {
    const v = body.worship_team_id
    if (typeof v !== 'string' || v.trim() === '') {
      return c.json({ error: 'worship_team_id must be a non-empty string' }, 400)
    }
    updates.worship_team_id = v.trim()
  }
  if (body.member_id !== undefined) {
    const v = body.member_id
    if (typeof v !== 'string' || v.trim() === '') {
      return c.json({ error: 'member_id must be a non-empty string' }, 400)
    }
    updates.member_id = v.trim()
  }
  if (body.role_id !== undefined) {
    updates.role_id = body.role_id === null ? null : String(body.role_id)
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
    .leftJoin(member, eq(worship_team_member.member_id, member.id))
    .leftJoin(worship_team, eq(worship_team_member.worship_team_id, worship_team.id))
    .leftJoin(worship_role, eq(worship_team_member.role_id, worship_role.id))
    .where(
      and(
        eq(worship_team_member.active_ind, 1),
        eq(member.active_ind, 1),
        eq(worship_team.active_ind, 1),
        eq(worship_role.active_ind, 1),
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
