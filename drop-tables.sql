PRAGMA defer_foreign_keys = ON;
DROP TABLE IF EXISTS d1_migrations;
DROP TABLE IF EXISTS worship_participant;
DROP TABLE IF EXISTS song_upload_file;
DROP TABLE IF EXISTS worship_song_participant;
DROP TABLE IF EXISTS worship_song_version_participant;
DROP TABLE IF EXISTS worship_song_version;
DROP TABLE IF EXISTS worship_song;
DROP TABLE IF EXISTS worship_team_member;
DROP TABLE IF EXISTS worship_member;
DROP TABLE IF EXISTS song_version;
DROP TABLE IF EXISTS worship_role;
DROP TABLE IF EXISTS worship_team;
DROP TABLE IF EXISTS worship;
DROP TABLE IF EXISTS song;
DROP TABLE IF EXISTS user;

PRAGMA defer_foreign_keys = OFF;