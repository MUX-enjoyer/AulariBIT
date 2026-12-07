ALTER TABLE `contribucions` ADD `public` integer DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `contribucions_public` ON `contribucions` (`public`,`actualitzat`);--> statement-breakpoint
ALTER TABLE `missatges` ADD `autor` integer REFERENCES usuaris(id) ON DELETE cascade;--> statement-breakpoint
ALTER TABLE `missatges` ADD `amagat` integer;