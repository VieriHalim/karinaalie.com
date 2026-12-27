import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { ensureMenuSeeded, getMenuCategories, getMenuDb } from "@/lib/menu-store";
import type { MenuGroup } from "@/lib/menu-data";

type AdminAction =
  | { action: "saveCategory"; category: { id?: string; idName?: string; enName?: string; group?: MenuGroup; image?: string; pos?: string } }
  | { action: "deleteCategory"; id?: string }
  | { action: "saveProduct"; product: { id?: string; categoryId?: string; nameId?: string; nameEn?: string; descriptionId?: string; descriptionEn?: string; price?: number; image?: string | null } }
  | { action: "deleteProduct"; id?: string };

const groups = new Set<MenuGroup>(["meat", "seafood", "comfort"]);
const clean = (value: unknown) => typeof value === "string" ? value.trim() : "";

function unauthorized() {
  return NextResponse.json({ error: "Sesi admin berakhir. Silakan masuk kembali." }, { status: 401 });
}

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  return NextResponse.json({ categories: await getMenuCategories() });
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const body = await request.json().catch(() => null) as AdminAction | null;
  if (!body) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

  const database = getMenuDb();
  await ensureMenuSeeded(database);
  const now = Date.now();

  if (body.action === "saveCategory") {
    const idName = clean(body.category.idName);
    const enName = clean(body.category.enName);
    const image = clean(body.category.image);
    const group = body.category.group;
    if (!idName || !enName || !image || !group || !groups.has(group)) return NextResponse.json({ error: "Lengkapi semua data kategori." }, { status: 400 });
    const id = clean(body.category.id) || `category-${crypto.randomUUID()}`;
    const existing = await database.prepare("SELECT sort_order FROM menu_categories WHERE id = ?").bind(id).first<{ sort_order: number }>();
    const nextOrder = existing?.sort_order ?? Number((await database.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS value FROM menu_categories").first<{ value: number }>())?.value ?? 0);
    await database.prepare(`INSERT INTO menu_categories
      (id, name_id, name_en, group_name, image_url, image_position, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name_id = excluded.name_id, name_en = excluded.name_en, group_name = excluded.group_name,
      image_url = excluded.image_url, image_position = excluded.image_position, updated_at = excluded.updated_at`).bind(
      id, idName, enName, group, image, clean(body.category.pos) || "50%", nextOrder, now, now,
    ).run();
  } else if (body.action === "deleteCategory") {
    const id = clean(body.id);
    if (!id) return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 400 });
    await database.batch([
      database.prepare("DELETE FROM menu_products WHERE category_id = ?").bind(id),
      database.prepare("DELETE FROM menu_categories WHERE id = ?").bind(id),
    ]);
  } else if (body.action === "saveProduct") {
    const nameId = clean(body.product.nameId);
    const nameEn = clean(body.product.nameEn);
    const descriptionId = clean(body.product.descriptionId);
    const descriptionEn = clean(body.product.descriptionEn);
    const categoryId = clean(body.product.categoryId);
    const price = Number(body.product.price);
    if (!nameId || !nameEn || !categoryId || !Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Lengkapi semua data produk." }, { status: 400 });
    const id = clean(body.product.id) || `product-${crypto.randomUUID()}`;
    const existing = await database.prepare("SELECT sort_order FROM menu_products WHERE id = ?").bind(id).first<{ sort_order: number }>();
    const nextOrder = existing?.sort_order ?? Number((await database.prepare("SELECT COALESCE(MAX(sort_order), -1) + 1 AS value FROM menu_products WHERE category_id = ?").bind(categoryId).first<{ value: number }>())?.value ?? 0);
    await database.prepare(`INSERT INTO menu_products
      (id, category_id, name_id, name_en, description_id, description_en, price, image_url, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name_id = excluded.name_id, name_en = excluded.name_en,
      description_id = excluded.description_id, description_en = excluded.description_en, price = excluded.price,
      image_url = excluded.image_url, updated_at = excluded.updated_at`).bind(
      id, categoryId, nameId, nameEn, descriptionId, descriptionEn, Math.round(price), clean(body.product.image) || null, nextOrder, now, now,
    ).run();
  } else if (body.action === "deleteProduct") {
    const id = clean(body.id);
    if (!id) return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 400 });
    await database.prepare("DELETE FROM menu_products WHERE id = ?").bind(id).run();
  } else {
    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  }

  return NextResponse.json({ categories: await getMenuCategories() });
}
