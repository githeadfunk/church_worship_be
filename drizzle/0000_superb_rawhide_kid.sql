CREATE TABLE `member` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `song` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `song_version` (
	`id` text PRIMARY KEY NOT NULL,
	`song_id` text NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`song_id`) REFERENCES `song`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`worship_date` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `worship_participant` (
	`id` text PRIMARY KEY NOT NULL,
	`worship_id` text NOT NULL,
	`worship_team_id` text NOT NULL,
	`member_id` text NOT NULL,
	FOREIGN KEY (`worship_id`) REFERENCES `worship`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`worship_team_id`) REFERENCES `worship_team`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `worship_team` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `worship_team_member` (
	`id` text PRIMARY KEY NOT NULL,
	`worship_team_id` text NOT NULL,
	`member_id` text NOT NULL,
	FOREIGN KEY (`worship_team_id`) REFERENCES `worship_team`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON UPDATE no action ON DELETE no action
);
