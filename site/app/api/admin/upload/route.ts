import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getRuntimeEnv } from "@/lib/runtime-env";

const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Sesi admin berakhir." }, { status: 401 });
  const bucket = getRuntimeEnv().BUCKET;
  if (!bucket) return NextResponse.json({ error: "Penyimpanan gambar belum tersedia." }, { status: 503 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !extensions[file.type]) return NextResponse.json({ error: "Gunakan gambar JPG, PNG, WebP, atau AVIF." }, { status: 400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Ukuran gambar maksimal 10 MB." }, { status: 400 });

  const key = `menu/${crypto.randomUUID()}.${extensions[file.type]}`;
  await bucket.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return NextResponse.json({ url: `/api/media/${key}` });
}
