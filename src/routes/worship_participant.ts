import { Hono, type Context } from 'hono'
import {
  createDb,
  worship_participant,
  worship,
  worship_member,
  worship_role,
  eq,
  and,
} from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipParticipantRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

worshipParticipantRoute.use('*', authMiddleware)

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

function selectParticipantWithNames(db: ReturnType<typeof createDb>) {
  return db.select({
    id: worship_participant.id,
    worship_id: worship_participant.worship_id,
    member_id: worship_participant.member_id,
    role_id: worship_participant.role_id,
    worship_name: worship.name,
    member_name: worship_member.name,
    role_name: worship_role.name,
  })
}

// GET /api/worship-participant → list all active participants
worshipParticipantRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const worship_id = c.req.query('worship_id')
  const member_id = c.req.query('member_id')
  const role_id = c.req.query('role_id')

  const conditions = [
    eq(worship_participant.active_ind, 1),
    eq(worship.active_ind, 1),
    eq(worship_member.active_ind, 1),
  ]

  if (worship_id) {
    const parsed = parseId(worship_id)
    if (parsed !== null) {
      conditions.push(eq(worship_participant.worship_id, String(parsed)))
    }
  }

  if (member_id) {
    const parsed = parseId(member_id)
    if (parsed !== null) {
      conditions.push(eq(worship_participant.member_id, String(parsed)))
    }
  }

  if (role_id) {
    const parsed = parseId(role_id)
    if (parsed !== null) {
      conditions.push(eq(worship_participant.role_id, String(parsed)))
    }
  }

  const participants = await selectParticipantWithNames(db)
    .from(worship_participant)
    .leftJoin(worship, eq(worship_participant.worship_id, worship.id))
    .leftJoin(worship_member, eq(worship_participant.member_id, worship_member.id))
    .leftJoin(worship_role, and(eq(worship_participant.role_id, worship_role.id), eq(worship_role.active_ind, 1)))
    .where(and(...conditions))
    .orderBy(worship_participant.id)

  return c.json({ participants })
})

// POST /api/worship-participant → create a participant
worshipParticipantRoute.post('/', async (c) => {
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

  const worship_id = parseIdField(body.worship_id)
  const member_id = parseIdField(body.member_id)
  const role_id = parseIdField(body.role_id)

  if (worship_id === null) {
    return c.json({ error: 'worship_id is required' }, 400)
  }

  const [created] = await db
    .insert(worship_participant)
    .values({
      worship_id,
      member_id,
      role_id,
    })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create participant' }, 500)
  }

  return c.json({ worship_participant: created }, 201)
})

// GET /api/worship-participant/:id → get a participant by ID
worshipParticipantRoute.get('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid participant ID' }, 400)

  const db = createDb(c.env)
  const [participant] = await selectParticipantWithNames(db)
    .from(worship_participant)
    .leftJoin(worship, eq(worship_participant.worship_id, worship.id))
    .leftJoin(worship_member, eq(worship_participant.member_id, worship_member.id))
    .leftJoin(worship_role, eq(worship_participant.role_id, worship_role.id))
    .where(
      and(
        eq(worship_participant.active_ind, 1),
        eq(worship_participant.id, id)
      )
    )

  if (!participant) return c.json({ error: 'Participant not found' }, 404)
  return c.json({ worship_participant: participant })
})

// PUT /api/worship-participant/:id → partial update
worshipParticipantRoute.put('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid participant ID' }, 400)

  const body = await readJsonObject(c)
  if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

  const updates: {
    worship_id?: string
    member_id?: string | null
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

  if (body.worship_id !== undefined) {
    const v = parseIdField(body.worship_id)
    if (v === null) {
      return c.json({ error: 'worship_id must be a non-empty string or positive integer' }, 400)
    }
    updates.worship_id = v
  }
  if (body.member_id !== undefined) {
    updates.member_id = parseIdField(body.member_id)
  }
  if (body.role_id !== undefined) {
    updates.role_id = parseIdField(body.role_id)
  }

  if (Object.keys(updates).length === 0) {
    return c.json(
      {
        error: 'No fields to update (provide worship_id, member_id, and/or role_id)',
      },
      400,
    )
  }

  const db = createDb(c.env)
  const [existing] = await db
    .select()
    .from(worship_participant)
    .where(eq(worship_participant.id, id))
  if (!existing) return c.json({ error: 'Participant not found' }, 404)

  await db.update(worship_participant).set(updates).where(eq(worship_participant.id, id))

  const [updated] = await selectParticipantWithNames(db)
    .from(worship_participant)
    .leftJoin(worship, eq(worship_participant.worship_id, worship.id))
    .leftJoin(worship_member, eq(worship_participant.member_id, worship_member.id))
    .leftJoin(worship_role, eq(worship_participant.role_id, worship_role.id))
    .where(eq(worship_participant.id, id))

  return c.json({ worship_participant: updated })
})

// DELETE /api/worship-participant/:id → soft-delete
worshipParticipantRoute.delete('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid participant ID' }, 400)

  const db = createDb(c.env)
  const [existing] = await db
    .select()
    .from(worship_participant)
    .where(and(eq(worship_participant.active_ind, 1), eq(worship_participant.id, id)))
  if (!existing) return c.json({ error: 'Participant not found' }, 404)

  await db.update(worship_participant).set({ active_ind: 0 }).where(eq(worship_participant.id, id))
  return c.json({ success: true })
})
