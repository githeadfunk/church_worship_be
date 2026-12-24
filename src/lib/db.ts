/**
 * Drizzle ORM client factory bound to the D1 database.
 *
 * Usage:
 *   import { createDb, worship, eq } from '@/lib/db'
 *   const db = createDb(c.env)
 *   const rows = await db.select().from(worship)
 */
import { drizzle } from 'drizzle-orm/d1'
import { eq, and, sql, like } from 'drizzle-orm'
import { worship, worship_team, worship_role, worship_member, worship_team_member, song, song_upload_file, worship_participant, worship_song, worship_song_participant, user } from '../schema'
import type { Bindings } from '../types'

/**
 * Create a Drizzle ORM instance using the D1 database binding.
 */
export function createDb(env: Bindings) {
  return drizzle(env.DB)
}

/**
 * Re-export commonly used Drizzle primitives so route handlers stay concise.
 */
export { worship, worship_team, worship_role, worship_member, worship_team_member, song, song_upload_file, worship_participant, worship_song, worship_song_participant, user, eq, and, sql, like }
