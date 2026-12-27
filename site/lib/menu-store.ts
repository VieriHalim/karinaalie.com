import { initialMenuCategories, type MenuCategory, type MenuGroup } from "@/lib/menu-data";
import { getRuntimeEnv } from "@/lib/runtime-env";

type CategoryRow = {
  id: string;
  name_id: string;
  name_en: string;
  group_name: MenuGroup;
  image_url: string;
  image_position: string;
  sort_order: number;
};

type ProductRow = {
  id: string;
  category_id: string;
  name_id: string;
  name_en: string;
  description_id: string;
  description_en: string;
  price: number;
  image_url: string | null;
  sort_order: number;
};

export function getMenuDb(): D1Database {
  const database = getRuntimeEnv().DB;
  if (!database) throw new Error("Menu database is unavailable.");
  return database;
}

export async function ensureMenuSeeded(database = getMenuDb()) {
  const row = await database.prepare("SELECT COUNT(*) AS count FROM menu_categories").first<{ count: number }>();
  if (Number(row?.count ?? 0) > 0) return;

  const now = Date.now();
  const statements: D1PreparedStatement[] = [];
  initialMenuCategories.forEach((category, categoryIndex) => {
    statements.push(
      database.prepare(`INSERT OR IGNORE INTO menu_categories
        (id, name_id, name_en, group_name, image_url, image_position, sort_order, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        category.id,
        category.idName,
        category.enName,
        category.group,
        category.image,
        category.pos,
        categoryIndex,
        now,
        now,
      ),
    );
    category.products.forEach((item, productIndex) => {
      statements.push(
        database.prepare(`INSERT OR IGNORE INTO menu_products
          (id, category_id, name_id, name_en, description_id, description_en, price, image_url, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
          item.id,
          category.id,
          item.name.id,
          item.name.en,
          item.description.id,
          item.description.en,
          item.price,
          item.image ?? null,
          productIndex,
          now,
          now,
        ),
      );
    });
  });
  await database.batch(statements);
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  const database = getMenuDb();
  await ensureMenuSeeded(database);
  const [categoryResult, productResult] = await database.batch([
    database.prepare("SELECT id, name_id, name_en, group_name, image_url, image_position, sort_order FROM menu_categories ORDER BY sort_order, created_at"),
    database.prepare("SELECT id, category_id, name_id, name_en, description_id, description_en, price, image_url, sort_order FROM menu_products ORDER BY sort_order, created_at"),
  ]);

  const categories = categoryResult.results as unknown as CategoryRow[];
  const products = productResult.results as unknown as ProductRow[];
  return categories.map((category) => ({
    id: category.id,
    idName: category.name_id,
    enName: category.name_en,
    group: category.group_name,
    image: category.image_url,
    pos: category.image_position,
    products: products
      .filter((item) => item.category_id === category.id)
      .map((item) => ({
        id: item.id,
        name: { id: item.name_id, en: item.name_en },
        description: { id: item.description_id, en: item.description_en },
        price: item.price,
        image: item.image_url,
      })),
  }));
}
