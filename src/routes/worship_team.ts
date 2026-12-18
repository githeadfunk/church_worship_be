import { Hono, type Context } from 'hono'
import { createDb, worship_team, eq, and } from '../lib/db'
import { authMiddleware } from '../middleware/auth'
import type { Bindings, Variables } from '../types'

export const worshipTeamRoute = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

worshipTeamRoute.use('*', authMiddleware)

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

// GET /api/worship-team → list all worship teams
worshipTeamRoute.get('/', async (c) => {
  const db = createDb(c.env)
  const teams = await db
    .select()
    .from(worship_team)
    .where(eq(worship_team.active_ind, 1))
    .orderBy(worship_team.id)
  return c.json({ worshipTeam: teams })
})

// POST /api/worship-team → create a worship team
worshipTeamRoute.post('/', async (c) => {
  const db = createDb(c.env)
  const body = await readJsonObject(c)

  if (body === null) {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const name = body.name
  if (typeof name !== 'string' || name.trim() === '') {
    return c.json({ error: 'name is required' }, 400)
  }

  const [created] = await db
    .insert(worship_team)
    .values({ name: name.trim() })
    .returning()

  if (!created) {
    return c.json({ error: 'Failed to create worship team' }, 500)
  }

  return c.json({ worshipTeam: created }, 201)
})

// GET /api/worship-team/:id → get a worship team by ID
worshipTeamRoute.get('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team ID' }, 400)

  const db = createDb(c.env)
  const [team] = await db
    .select()
    .from(worship_team)
    .where(and(eq(worship_team.active_ind, 1), eq(worship_team.id, id)))

  if (!team) return c.json({ error: 'Worship team not found' }, 404)
  return c.json({ worshipTeam: team })
})

// PUT /api/worship-team/:id → update a worship team
worshipTeamRoute.put('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team ID' }, 400)

  const body = await readJsonObject(c)
  if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

  if (!Object.prototype.hasOwnProperty.call(body, 'name')) {
    return c.json({ error: 'No fields to update (provide name)' }, 400)
  }

  const name = body.name
  if (typeof name !== 'string' || name.trim() === '') {
    return c.json({ error: 'name must be a non-empty string' }, 400)
  }

  const db = createDb(c.env)
  const [existing] = await db.select().from(worship_team).where(eq(worship_team.id, id))
  if (!existing) return c.json({ error: 'Worship team not found' }, 404)

  await db.update(worship_team).set({ name: name.trim() }).where(eq(worship_team.id, id))

  const [updated] = await db.select().from(worship_team).where(eq(worship_team.id, id))
  return c.json({ worshipTeam: updated })
})

// DELETE /api/worship-team/:id → soft-delete a worship team (active_ind = 0)
worshipTeamRoute.delete('/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) return c.json({ error: 'Invalid worship team ID' }, 400)

  const db = createDb(c.env)
  const [existing] = await db
    .select()
    .from(worship_team)
    .where(and(eq(worship_team.active_ind, 1), eq(worship_team.id, id)))
  if (!existing) return c.json({ error: 'Worship team not found' }, 404)

  await db.update(worship_team).set({ active_ind: 0 }).where(eq(worship_team.id, id))
  return c.json({ success: true })
})