ALTER TABLE `accessos` ADD `ip_hash` text;--> statement-breakpoint
CREATE INDEX `accessos_ip` ON `accessos` (`ip_hash`,`creat`);