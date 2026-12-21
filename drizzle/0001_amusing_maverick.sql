CREATE TABLE `worship_song` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_id` text NOT NULL,
	`song_id` text NOT NULL,
	`pattern` text,
	`order` integer NOT NULL,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`worship_id`) REFERENCES `worship`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `song`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship_song_participant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_song_id` text NOT NULL,
	`member_id` text NOT NULL,
	`role_id` text,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`worship_song_id`) REFERENCES `worship_song`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `worship_member`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`role_id`) REFERENCES `worship_role`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
DROP TABLE `song_version`;--> statement-breakpoint
DROP TABLE `worship_song_version`;--> statement-breakpoint
DROP TABLE `worship_song_version_participant`;--> statement-breakpoint
ALTER TABLE `song` ADD `pattern` text;