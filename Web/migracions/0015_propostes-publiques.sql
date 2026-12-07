CREATE TABLE `revisions` (
	`proposta` integer NOT NULL,
	`usuari` integer NOT NULL,
	`creat` integer NOT NULL,
	PRIMARY KEY(`proposta`, `usuari`),
	FOREIGN KEY (`proposta`) REFERENCES `propostes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `contribucions` ADD `proposta` integer;--> statement-breakpoint
ALTER TABLE `propostes` ADD `text_base` text;