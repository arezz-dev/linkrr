import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId, mapProfileRow } from "@/lib/db";
import { validateUsername } from "@/lib/utils";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const db = getDb();
    const current = getProfileByUserId(user.id);
    if (!current) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const data = parsed.data;
    let nextUsername = current.username;

    if (data.username !== undefined && data.username.toLowerCase() !== current.username.toLowerCase()) {
      const check = validateUsername(data.username);
      if (!check.valid) {
        return NextResponse.json({ error: check.error || "Invalid username." }, { status: 400 });
      }
      const taken = db
        .prepare("SELECT id FROM profiles WHERE username = ? COLLATE NOCASE AND id != ?")
        .get(check.username, current.id);
      if (taken) {
        return NextResponse.json(
          { error: `linkrr.com/${check.username} is already taken.` },
          { status: 409 }
        );
      }
      nextUsername = check.username;
    }

    const mergedTheme = data.themeConfig
      ? { ...current.themeConfig, ...data.themeConfig }
      : current.themeConfig;

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE profiles SET
        username = ?,
        display_name = ?,
        bio = ?,
        avatar_url = ?,
        banner_url = ?,
        location = ?,
        verified = ?,
        theme_id = ?,
        theme_config_json = ?,
        seo_title = ?,
        seo_description = ?,
        hide_branding = ?,
        show_share_button = ?,
        social_position = ?,
        updated_at = ?
      WHERE id = ?
    `).run(
      nextUsername,
      data.displayName ?? current.displayName,
      data.bio ?? current.bio,
      data.avatarUrl ?? current.avatarUrl,
      data.bannerUrl ?? current.bannerUrl,
      data.location ?? current.location,
      (data.verified ?? current.verified) ? 1 : 0,
      data.themeId ?? current.themeId,
      JSON.stringify(mergedTheme),
      data.seoTitle ?? current.seoTitle,
      data.seoDescription ?? current.seoDescription,
      (data.hideBranding ?? current.hideBranding) ? 1 : 0,
      (data.showShareButton ?? current.showShareButton) ? 1 : 0,
      data.socialPosition ?? current.socialPosition,
      now,
      current.id
    );

    const updatedRow = db.prepare("SELECT * FROM profiles WHERE id = ?").get(current.id);
    return NextResponse.json({
      profile: updatedRow ? mapProfileRow(updatedRow) : null,
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to save profile." }, { status: 500 });
  }
}
