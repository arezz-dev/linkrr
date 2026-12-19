import { NextResponse } from "next/server";
import { getDb, parseThemeConfig } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM templates ORDER BY sort_order ASC")
    .all();

  let templates = rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    description: String(r.description),
    tags: JSON.parse(String(r.tags_json || "[]")) as string[],
    isFeatured: Boolean(r.is_featured),
    themeConfig: parseThemeConfig(String(r.theme_config_json)),
  }));

  if (category && category !== "All") {
    templates = templates.filter((t) => t.category === category);
  }
  if (q) {
    templates = templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({ templates });
}
