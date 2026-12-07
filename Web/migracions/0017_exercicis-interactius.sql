CREATE TABLE `exercicis` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`practica` text NOT NULL,
	`exercici` integer NOT NULL,
	`estat` text NOT NULL,
	`moment` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `exercicis_usuari_exercici` ON `exercicis` (`usuari`,`practica`,`exercici`);