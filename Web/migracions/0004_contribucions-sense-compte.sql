ALTER TABLE `contribucions` ADD `correu` text;--> statement-breakpoint
CREATE INDEX `contribucions_correu` ON `contribucions` (`correu`);