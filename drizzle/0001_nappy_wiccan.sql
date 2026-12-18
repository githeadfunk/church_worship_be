PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_member` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_member`("id", "name") SELECT "id", "name" FROM `member`;--> statement-breakpoint
DROP TABLE `member`;--> statement-breakpoint
ALTER TABLE `__new_member` RENAME TO `member`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_song` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_song`("id", "name") SELECT "id", "name" FROM `song`;--> statement-breakpoint
DROP TABLE `song`;--> statement-breakpoint
ALTER TABLE `__new_song` RENAME TO `song`;--> statement-breakpoint
CREATE TABLE `__new_song_version` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`song_id` text NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`song_id`) REFERENCES `song`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_song_version`("id", "song_id", "name") SELECT "id", "song_id", "name" FROM `song_version`;--> statement-breakpoint
DROP TABLE `song_version`;--> statement-breakpoint
ALTER TABLE `__new_song_version` RENAME TO `song_version`;--> statement-breakpoint
CREATE TABLE `__new_worship` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`worship_date` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_worship`("id", "name", "worship_date") SELECT "id", "name", "worship_date" FROM `worship`;--> statement-breakpoint
DROP TABLE `worship`;--> statement-breakpoint
ALTER TABLE `__new_worship` RENAME TO `worship`;--> statement-breakpoint
CREATE TABLE `__new_worship_participant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_id` text NOT NULL,
	`worship_team_id` text NOT NULL,
	`member_id` text NOT NULL,
	FOREIGN KEY (`worship_id`) REFERENCES `worship`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`worship_team_id`) REFERENCES `worship_team`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_worship_participant`("id", "worship_id", "worship_team_id", "member_id") SELECT "id", "worship_id", "worship_team_id", "member_id" FROM `worship_participant`;--> statement-breakpoint
DROP TABLE `worship_participant`;--> statement-breakpoint
ALTER TABLE `__new_worship_participant` RENAME TO `worship_participant`;--> statement-breakpoint
CREATE TABLE `__new_worship_team` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_worship_team`("id", "name") SELECT "id", "name" FROM `worship_team`;--> statement-breakpoint
DROP TABLE `worship_team`;--> statement-breakpoint
ALTER TABLE `__new_worship_team` RENAME TO `worship_team`;--> statement-breakpoint
CREATE TABLE `__new_worship_team_member` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_team_id` text NOT NULL,
	`member_id` text NOT NULL,
	FOREIGN KEY (`worship_team_id`) REFERENCES `worship_team`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_worship_team_member`("id", "worship_team_id", "member_id") SELECT "id", "worship_team_id", "member_id" FROM `worship_team_member`;--> statement-breakpoint
DROP TABLE `worship_team_member`;--> statement-breakpoint
ALTER TABLE `__new_worship_team_member` RENAME TO `worship_team_member`;