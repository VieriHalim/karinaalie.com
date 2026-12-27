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

// The schema migration only adds nullable archive fields and a release ledger.
// Publish the printed menu once, in a single atomic D1 batch. Later changes,
// including a deliberate deletion of the last item, must survive deployments.
const EDITION = "karina-printed-2026-12";
const originalExamples = [
  "kung-pao", "lemon-chicken", "canton-chicken", "char-siu", "sweet-sour-pork", "crispy-belly",
  "hargow", "siumai", "xiaolongbao", "roast-duck", "honey-roast", "roast-combo",
  "chicken-congee", "seafood-congee", "fish-congee", "salt-pepper-squid", "xo-squid", "crispy-squid",
  "birthday-noodle", "seafood-noodle", "beef-gravy-noodle", "yangzhou-rice", "hainan-rice", "seafood-rice",
  "hk-steamed-fish", "sweet-sour-fish", "tauco-fish", "asparagus-soup", "wonton-soup", "corn-soup",
  "garlic-kailan", "cap-cay", "mapo-tofu", "chinese-tea", "lychee-tea", "plum-juice",
  "hotplate-tofu", "fu-yung-hai", "tofu-roll",
];

export async function ensureMenuSeeded(database = getMenuDb()) {
  const applied = () => database.prepare("SELECT id FROM menu_releases WHERE id = ?").bind(EDITION).first();
  if (await applied()) return;
  const now = Date.now();
  const categories = initialMenuCategories.map(({ id, idName, enName, group, image, pos }) =>
    ({ id, idName, enName, group, image, pos }));
  const items = initialMenuCategories.flatMap(category => category.products.map((item, order) => ({
    id: item.id, parent: category.id, name: item.name, price: item.price, order,
  })));

  try {
    await database.batch([
      // A competing first request cannot apply a second copy of the menu.
      database.prepare("INSERT INTO menu_releases (id, applied_at) VALUES (?, ?)").bind(EDITION, now),
      database.prepare(`UPDATE menu_products SET archived_at = ?
        WHERE archived_at IS NULL AND created_at = updated_at AND image_url IS NULL
          AND id IN (SELECT value FROM json_each(?))`).bind(now, JSON.stringify(originalExamples)),
      database.prepare(`UPDATE menu_categories SET archived_at = ?
        WHERE id IN ('dim-sum', 'roast') AND created_at = updated_at AND image_url = '/menu-meat.png'
        AND NOT EXISTS (SELECT 1 FROM menu_products WHERE category_id = menu_categories.id AND archived_at IS NULL)`).bind(now),
      database.prepare(`INSERT INTO menu_categories
        (id, name_id, name_en, group_name, image_url, image_position, sort_order, created_at, updated_at)
        SELECT json_extract(value, '$.id'), json_extract(value, '$.idName'), json_extract(value, '$.enName'),
          json_extract(value, '$.group'), json_extract(value, '$.image'), json_extract(value, '$.pos'), key, ?, ?
        FROM json_each(?) WHERE 1
        ON CONFLICT(id) DO UPDATE SET name_id = excluded.name_id, name_en = excluded.name_en,
          group_name = excluded.group_name, image_url = excluded.image_url, image_position = excluded.image_position,
          sort_order = excluded.sort_order, updated_at = excluded.updated_at
        WHERE menu_categories.created_at = menu_categories.updated_at
        AND menu_categories.image_url IN ('/menu-meat.png','/menu-seafood.png','/menu-vegetable.png','/karina-alie-hero.png')`)
        .bind(now, now, JSON.stringify(categories)),
      database.prepare(`INSERT INTO menu_products
        (id, category_id, name_id, name_en, description_id, description_en, price, image_url, sort_order, created_at, updated_at)
        SELECT json_extract(value, '$.id'), json_extract(value, '$.parent'), json_extract(value, '$.name.id'),
          json_extract(value, '$.name.en'), '', '', json_extract(value, '$.price'), NULL,
          json_extract(value, '$.order'), ?, ? FROM json_each(?)`)
        .bind(now, now, JSON.stringify(items)),
    ]);
  } catch (error) {
    // D1 rolls back a failing batch. Only a concurrently completed release is safe to accept.
    if (!await applied()) throw error;
  }
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  const database = getMenuDb();
  await ensureMenuSeeded(database);
  const [categoryResult, productResult] = await database.batch([
    database.prepare("SELECT id, name_id, name_en, group_name, image_url, image_position, sort_order FROM menu_categories WHERE archived_at IS NULL ORDER BY sort_order, created_at"),
    database.prepare("SELECT id, category_id, name_id, name_en, description_id, description_en, price, image_url, sort_order FROM menu_products WHERE archived_at IS NULL ORDER BY sort_order, created_at"),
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
