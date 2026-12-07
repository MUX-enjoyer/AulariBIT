ALTER TABLE `usuaris` ADD `benvinguda` integer DEFAULT false NOT NULL;--> statement-breakpoint
-- Els comptes que ja existien no han de rebre cap correu de benvinguda: ja fa temps que hi són.
UPDATE `usuaris` SET `benvinguda` = 1;
