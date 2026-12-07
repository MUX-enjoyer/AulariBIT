CREATE TABLE `peticions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`mena` text NOT NULL,
	`clau` text NOT NULL,
	`moment` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `peticions_clau` ON `peticions` (`mena`,`clau`,`moment`);--> statement-breakpoint
CREATE INDEX `peticions_moment` ON `peticions` (`mena`,`moment`);