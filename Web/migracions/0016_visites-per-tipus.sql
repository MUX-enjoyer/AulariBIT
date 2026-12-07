-- Les visites es compten també per tipus (sense compte, amb compte, editor). Les d'abans eren totes sense compte o d'usuaris (no es distingien) i queden com a «anonim».
CREATE TABLE `__new_visites` (
	`dia` text NOT NULL,
	`cami` text NOT NULL,
	`qui` text DEFAULT 'anonim' NOT NULL,
	`vistes` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`dia`, `cami`, `qui`)
);
--> statement-breakpoint
INSERT INTO `__new_visites`("dia", "cami", "qui", "vistes") SELECT "dia", "cami", 'anonim', "vistes" FROM `visites`;--> statement-breakpoint
DROP TABLE `visites`;--> statement-breakpoint
ALTER TABLE `__new_visites` RENAME TO `visites`;--> statement-breakpoint
