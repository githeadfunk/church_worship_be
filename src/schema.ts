import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const worship = sqliteTable('worship', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  worship_date: text('worship_date').notNull(),
  location: text('location'),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_team = sqliteTable('worship_team', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_role = sqliteTable('worship_role', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_member = sqliteTable('worship_member', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  role_id: text('role_id').references(() => worship_role.id),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_team_member = sqliteTable('worship_team_member', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_team_id: text('worship_team_id').notNull().references(() => worship_team.id), 
  member_id: text('member_id').notNull().references(() => worship_member.id),
  role_id: text('role_id').references(() => worship_role.id),
  active_ind: integer('active_ind').notNull().default(1)
})

export const song = sqliteTable('song', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const song_version = sqliteTable('song_version', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  song_id: text('song_id').notNull().references(() => song.id),
  name: text('name').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_song_verion = sqliteTable('worship_song_version', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_id: text('worship_id').notNull().references(() => worship.id),
  song_version_id: text('song_version_id').notNull().references(() => song_version.id),
  order: integer('order').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_song_version_participant = sqliteTable('worship_song_version_participant', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_song_version_id: text('worship_song_version_id').notNull().references(() => worship_song_verion.id),
  member_id: text('member_id').notNull().references(() => worship_member.id),
  role_id: text('role_id').references(() => worship_role.id),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_participant = sqliteTable('worship_participant', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_id: text('worship_id').notNull().references(() => worship.id),
  member_id: text('member_id').references(() => worship_member.id),
  role_id: text('role_id').references(() => worship_role.id),
  active_ind: integer('active_ind').notNull().default(1)
})