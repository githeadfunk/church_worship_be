import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const worship = sqliteTable('worship', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  worship_date: text('worship_date').notNull(),
  location: text('location'),
  note: text('note'),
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
  pattern: text('pattern'),
  active_ind: integer('active_ind').notNull().default(1)
})

export const song_upload_file = sqliteTable('song_upload_file', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  song_id: text('song_id').notNull().references(() => song.id),
  file_key: text('file_key').notNull(),
  file_name: text('file_name').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_song = sqliteTable('worship_song', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_id: text('worship_id').notNull().references(() => worship.id),
  song_id: text('song_id').notNull().references(() => song.id),
  pattern: text('pattern'),
  note: text('note'),
  order: integer('order').notNull(),
  active_ind: integer('active_ind').notNull().default(1)
})

export const worship_song_participant = sqliteTable('worship_song_participant', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  worship_song_id: text('worship_song_id').notNull().references(() => worship_song.id),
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

export const user = sqliteTable('user', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  full_name: text('full_name'),
  auth0_sub: text('auth0_sub').notNull(),
  member_id: text('member_id').references(() => worship_member.id),
  active_ind: integer('active_ind').notNull().default(1)
})