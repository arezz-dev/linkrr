import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId, mapSocialRow } from "@/lib/db";
import { socialReplaceSchema } from "@/lib/validation";

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = socialReplaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid social icons." },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare("DELETE FROM social_icons WHERE profile_id = ?").run(profile.id);
    const insert = db.prepare(
      "INSERT INTO social_icons (id, profile_id, platform, url, position, is_active) VALUES (?, ?, ?, ?, ?, ?)"
    );

    parsed.data.items.forEach((item, idx) => {
      insert.run(
        item.id || crypto.randomUUID(),
        profile.id,
        item.platform,
        item.url.trim(),
        idx,
        item.isActive ? 1 : 0
      );
    });

    const rows = db
      .prepare("SELECT * FROM social_icons WHERE profile_id = ? ORDER BY position ASC")
      .all(profile.id);
    return NextResponse.json({ socialIcons: rows.map(mapSocialRow) });
  } catch (err) {
    console.error("Socials replace error:", err);
    return NextResponse.json({ error: "Failed to save social icons." }, { status: 500 });
  }
}
