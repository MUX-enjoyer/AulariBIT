CREATE TABLE `missatges_versions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`missatge` integer NOT NULL,
	`contribucio` integer NOT NULL,
	`autor` integer,
	`cos` text NOT NULL,
	`escrit` integer NOT NULL,
	`moment` integer NOT NULL,
	`motiu` text NOT NULL,
	FOREIGN KEY (`contribucio`) REFERENCES `contribucions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`autor`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `missatges_versions_contribucio` ON `missatges_versions` (`contribucio`,`moment`);--> statement-breakpoint
ALTER TABLE `missatges` ADD `editat` integer;