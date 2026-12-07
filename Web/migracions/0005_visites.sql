CREATE TABLE `visites` (
	`dia` text NOT NULL,
	`cami` text NOT NULL,
	`vistes` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`dia`, `cami`)
);
