ALTER TABLE `contribucions` ADD `vist` integer;--> statement-breakpoint
ALTER TABLE `propostes` ADD `vist` integer;--> statement-breakpoint
-- El que ja hi havia abans d'aquesta migració es dona per vist: només avisem del que arribi després
UPDATE `contribucions` SET `vist` = `actualitzat`;--> statement-breakpoint
UPDATE `propostes` SET `vist` = coalesce(`resolt`, `creat`);
