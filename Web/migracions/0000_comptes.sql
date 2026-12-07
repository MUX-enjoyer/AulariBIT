CREATE TABLE `accessos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`correu` text NOT NULL,
	`hash_token` text NOT NULL,
	`hash_codi` text NOT NULL,
	`recorda` integer NOT NULL,
	`creat` integer NOT NULL,
	`caduca` integer NOT NULL,
	`usat` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `accessos_hash_token_unique` ON `accessos` (`hash_token`);--> statement-breakpoint
CREATE INDEX `accessos_correu` ON `accessos` (`correu`,`creat`);--> statement-breakpoint
CREATE TABLE `intents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`correu` text NOT NULL,
	`moment` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `intents_correu` ON `intents` (`correu`,`moment`);--> statement-breakpoint
CREATE TABLE `progres` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`assignatura` text NOT NULL,
	`tema` text NOT NULL,
	`capitol` text NOT NULL,
	`llegit_el` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `progres_usuari_capitol` ON `progres` (`usuari`,`capitol`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`hash` text PRIMARY KEY NOT NULL,
	`usuari` integer NOT NULL,
	`creat` integer NOT NULL,
	`caduca` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessions_usuari` ON `sessions` (`usuari`);--> statement-breakpoint
CREATE TABLE `usuaris` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`correu` text NOT NULL,
	`creat` integer NOT NULL,
	`darrer_acces` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `usuaris_correu_unique` ON `usuaris` (`correu`);