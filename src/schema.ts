import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const worship = sqliteTable('worship', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  worship_date: text('worship_date').notNull()
})

export const worship_team = sqliteTable('worship_team', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull()
})

export const member = sqliteTable('member', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull()
})

export const worship_team_member = sqliteTable('worship_team_member', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_team_id: text('worship_team_id').notNull().references(() => worship_team.id), 
  member_id: text('member_id').notNull().references(() => member.id)
})

export const worship_participant = sqliteTable('worship_participant', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_id: text('worship_id').notNull().references(() => worship.id),
  worship_team_id: text('worship_team_id').notNull().references(() => worship_team.id),
  member_id: text('member_id').notNull().references(() => member.id)
})

export const song = sqliteTable('song', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull()
})

export const song_version = sqliteTable('song_version', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  song_id: text('song_id').notNull().references(() => song.id),
  name: text('name').notNull()
})