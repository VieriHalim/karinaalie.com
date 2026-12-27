import { NextResponse } from "next/server";
import { getMenuCategories } from "@/lib/menu-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ categories: await getMenuCategories() });
  } catch {
    return NextResponse.json({ error: "Menu belum tersedia." }, { status: 503 });
  }
}
