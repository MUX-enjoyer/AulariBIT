CREATE TABLE `mesures` (
	`dia` text NOT NULL,
	`cami` text NOT NULL,
	`mena` text NOT NULL,
	`clau` text NOT NULL,
	`qui` text DEFAULT 'anonim' NOT NULL,
	`n` integer DEFAULT 0 NOT NULL,
	`suma` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`dia`, `cami`, `mena`, `clau`, `qui`)
);
--> statement-breakpoint
CREATE INDEX `mesures_mena` ON `mesures` (`mena`,`dia`);