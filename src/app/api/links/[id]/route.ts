import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId, mapLinkRow } from "@/lib/db";
import { linkUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const { id } = await context.params;
  const db = getDb();
  const existingRow = db
    .prepare("SELECT * FROM links WHERE id = ? AND profile_id = ?")
    .get(id, profile.id);
  if (!existingRow) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = linkUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const current = mapLinkRow(existingRow);
    const data = parsed.data;
    const mergedStyle = data.styleOverride
      ? { ...current.styleOverride, ...data.styleOverride }
      : current.styleOverride;

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE links SET
        type = ?,
        title = ?,
        url = ?,
        subtitle = ?,
        thumbnail_url = ?,
        icon = ?,
        style_override_json = ?,
        is_active = ?,
        is_pinned = ?,
        is_nsfw = ?,
        open_in_new_tab = ?,
        scheduled_start = ?,
        scheduled_end = ?,
        updated_at = ?
      WHERE id = ? AND profile_id = ?
    `).run(
      data.type ?? current.type,
      data.title ?? current.title,
      data.url ?? current.url,
      data.subtitle ?? current.subtitle,
      data.thumbnailUrl ?? current.thumbnailUrl,
      data.icon ?? current.icon,
      JSON.stringify(mergedStyle),
      (data.isActive ?? current.isActive) ? 1 : 0,
      (data.isPinned ?? current.isPinned) ? 1 : 0,
      (data.isNsfw ?? current.isNsfw) ? 1 : 0,
      (data.openInNewTab ?? current.openInNewTab) ? 1 : 0,
      data.scheduledStart !== undefined ? data.scheduledStart : current.scheduledStart,
      data.scheduledEnd !== undefined ? data.scheduledEnd : current.scheduledEnd,
      now,
      id,
      profile.id
    );

    const updated = db.prepare("SELECT * FROM links WHERE id = ?").get(id);
    return NextResponse.json({ link: updated ? mapLinkRow(updated) : null });
  } catch (err) {
    console.error("Update link error:", err);
    return NextResponse.json({ error: "Failed to update link." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const { id } = await context.params;
  const db = getDb();
  const result = db
    .prepare("DELETE FROM links WHERE id = ? AND profile_id = ?")
    .run(id, profile.id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
