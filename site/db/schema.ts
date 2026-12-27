import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const menuCategories = sqliteTable("menu_categories", {
  id: text("id").primaryKey(),
  nameId: text("name_id").notNull(),
  nameEn: text("name_en").notNull(),
  groupName: text("group_name").notNull(),
  imageUrl: text("image_url").notNull(),
  imagePosition: text("image_position").notNull().default("50%"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  archivedAt: integer("archived_at"),
});

export const menuProducts = sqliteTable("menu_products", {
  id: text("id").primaryKey(),
  categoryId: text("category_id").notNull().references(() => menuCategories.id, { onDelete: "cascade" }),
  nameId: text("name_id").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionId: text("description_id").notNull(),
  descriptionEn: text("description_en").notNull(),
  price: integer("price").notNull(),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  archivedAt: integer("archived_at"),
});

// A completed batch records its release here so later menu edits stay authoritative.
export const menuReleases = sqliteTable("menu_releases", {
  id: text("id").primaryKey(),
  appliedAt: integer("applied_at").notNull(),
});
