CREATE TABLE `menu_releases` (
	`id` text PRIMARY KEY NOT NULL,
	`applied_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `menu_categories` ADD `archived_at` integer;--> statement-breakpoint
ALTER TABLE `menu_products` ADD `archived_at` integer;