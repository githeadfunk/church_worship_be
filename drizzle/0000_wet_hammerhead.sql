CREATE TABLE `song` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`pattern` text,
	`active_ind` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `song_upload_file` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`song_id` text NOT NULL,
	`file_key` text NOT NULL,
	`file_name` text NOT NULL,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`song_id`) REFERENCES `song`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`full_name` text,
	`auth0_sub` text NOT NULL,
	`member_id` text,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `worship_member`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`worship_date` text NOT NULL,
	`location` text,
	`note` text,
	`active_ind` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `worship_member` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`role_id` text,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`role_id`) REFERENCES `worship_role`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship_participant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_id` text NOT NULL,
	`member_id` text,
	`role_id` text,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`worship_id`) REFERENCES `worship`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `worship_member`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`role_id`) REFERENCES `worship_role`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship_role` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`active_ind` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `worship_song` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_id` text NOT NULL,
	`song_id` text NOT NULL,
	`pattern` text,
	`note` text,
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
CREATE TABLE `worship_team` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`active_ind` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `worship_team_member` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`worship_team_id` text NOT NULL,
	`member_id` text NOT NULL,
	`role_id` text,
	`active_ind` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`worship_team_id`) REFERENCES `worship_team`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `worship_member`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`role_id`) REFERENCES `worship_role`(`id`) ON UPDATE no action ON DELETE no action
);
