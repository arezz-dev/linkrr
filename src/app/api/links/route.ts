import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId, mapLinkRow } from "@/lib/db";
import { linkCreateSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM links WHERE profile_id = ? ORDER BY is_pinned DESC, position ASC, created_at ASC")
    .all(profile.id);
  return NextResponse.json({ links: rows.map(mapLinkRow) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = linkCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid link payload." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxPosRow = db
      .prepare("SELECT COALESCE(MAX(position), -1) as max_pos FROM links WHERE profile_id = ?")
      .get(profile.id) as { max_pos: number };
    const nextPos = Number(maxPosRow.max_pos) + 1;

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const data = parsed.data;

    db.prepare(`
      INSERT INTO links (
        id, profile_id, type, title, url, subtitle, thumbnail_url, icon,
        style_override_json, is_active, is_pinned, is_nsfw, open_in_new_tab,
        scheduled_start, scheduled_end, position, click_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      id,
      profile.id,
      data.type,
      data.title,
      data.url,
      data.subtitle,
      data.thumbnailUrl,
      data.icon,
      JSON.stringify(data.styleOverride ?? {}),
      data.isActive ? 1 : 0,
      data.isPinned ? 1 : 0,
      data.isNsfw ? 1 : 0,
      data.openInNewTab ? 1 : 0,
      data.scheduledStart ?? null,
      data.scheduledEnd ?? null,
      nextPos,
      now,
      now
    );

    const row = db.prepare("SELECT * FROM links WHERE id = ?").get(id);
    return NextResponse.json({ link: row ? mapLinkRow(row) : null }, { status: 201 });
  } catch (err) {
    console.error("Create link error:", err);
    return NextResponse.json({ error: "Failed to create link." }, { status: 500 });
  }
}
