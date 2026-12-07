CREATE TABLE `adjunts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`contribucio` integer NOT NULL,
	`clau` text NOT NULL,
	`nom` text NOT NULL,
	`tipus` text NOT NULL,
	`mida` integer NOT NULL,
	`creat` integer NOT NULL,
	FOREIGN KEY (`contribucio`) REFERENCES `contribucions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `adjunts_clau_unique` ON `adjunts` (`clau`);--> statement-breakpoint
CREATE INDEX `adjunts_contribucio` ON `adjunts` (`contribucio`);--> statement-breakpoint
CREATE TABLE `contribucions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`tipus` text NOT NULL,
	`assumpte` text NOT NULL,
	`cos` text NOT NULL,
	`assignatura` text,
	`capitol` text,
	`estat` text NOT NULL,
	`creat` integer NOT NULL,
	`actualitzat` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `contribucions_estat` ON `contribucions` (`estat`,`actualitzat`);--> statement-breakpoint
CREATE INDEX `contribucions_usuari` ON `contribucions` (`usuari`,`creat`);--> statement-breakpoint
CREATE TABLE `cursant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`assignatura` text NOT NULL,
	`afegit` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cursant_usuari_assignatura` ON `cursant` (`usuari`,`assignatura`);--> statement-breakpoint
CREATE TABLE `desats` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`capitol` text NOT NULL,
	`desat_el` integer NOT NULL,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desats_usuari_capitol` ON `desats` (`usuari`,`capitol`);--> statement-breakpoint
CREATE TABLE `missatges` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`contribucio` integer NOT NULL,
	`de_admin` integer NOT NULL,
	`cos` text NOT NULL,
	`creat` integer NOT NULL,
	FOREIGN KEY (`contribucio`) REFERENCES `contribucions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `missatges_contribucio` ON `missatges` (`contribucio`,`creat`);--> statement-breakpoint
CREATE TABLE `propostes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuari` integer NOT NULL,
	`cami` text NOT NULL,
	`sha_base` text NOT NULL,
	`text` text NOT NULL,
	`nota` text NOT NULL,
	`estat` text NOT NULL,
	`resposta` text,
	`creat` integer NOT NULL,
	`resolt` integer,
	FOREIGN KEY (`usuari`) REFERENCES `usuaris`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `propostes_estat` ON `propostes` (`estat`,`creat`);--> statement-breakpoint
CREATE INDEX `propostes_usuari` ON `propostes` (`usuari`,`creat`);--> statement-breakpoint
ALTER TABLE `usuaris` ADD `alies` text;--> statement-breakpoint
ALTER TABLE `usuaris` ADD `avisos_relacionats` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `usuaris` ADD `avisos_externs` integer DEFAULT false NOT NULL;