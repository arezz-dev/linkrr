import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSession,
  hashPassword,
} from "@/lib/auth";
import { getDb, getProfileFullForOwner } from "@/lib/db";
import { getTemplateById } from "@/lib/templates";
import { validateUsername } from "@/lib/utils";
import { signupSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const usernameCheck = validateUsername(parsed.data.username);
    if (!usernameCheck.valid) {
      return NextResponse.json(
        { error: usernameCheck.error || "Invalid username." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existingEmail = db
      .prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE")
      .get(email);
    if (existingEmail) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const existingUser = db
      .prepare("SELECT id FROM profiles WHERE username = ? COLLATE NOCASE")
      .get(usernameCheck.username);
    if (existingUser) {
      return NextResponse.json(
        { error: `linkrr.com/${usernameCheck.username} is already taken.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const profileId = crypto.randomUUID();
    const template = getTemplateById(parsed.data.templateId || "chalk-minimal");
    const displayName =
      parsed.data.displayName?.trim() ||
      usernameCheck.username.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="${template.themeConfig.accentColor}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${template.themeConfig.buttonBgColor === template.themeConfig.accentColor ? template.themeConfig.buttonTextColor : "#FFFFFF"}" font-family="system-ui,sans-serif" font-weight="800" font-size="88">${displayName.slice(0, 2).toUpperCase()}</text></svg>`;
    const avatarUrl = `data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg)}`;

    db.prepare(
      "INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
    ).run(userId, email, hashPassword(parsed.data.password), now, now);

    db.prepare(`
      INSERT INTO profiles (
        id, user_id, username, display_name, bio, avatar_url, banner_url, location,
        verified, theme_id, theme_config_json, seo_title, seo_description,
        hide_branding, show_share_button, social_position, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, '', '', 0, ?, ?, ?, ?, 0, 1, 'top', ?, ?)
    `).run(
      profileId,
      userId,
      usernameCheck.username,
      displayName,
      "Creator sharing my favorite links, projects & updates.",
      avatarUrl,
      template.id,
      JSON.stringify(template.themeConfig),
      `${displayName} | linkrr`,
      `Find all of ${displayName}'s links on linkrr.com/${usernameCheck.username}`,
      now,
      now
    );

    // Seed two starter links so the new page looks immediately alive
    db.prepare(`
      INSERT INTO links (
        id, profile_id, type, title, url, subtitle, thumbnail_url, icon,
        style_override_json, is_active, is_pinned, is_nsfw, open_in_new_tab,
        position, click_count, created_at, updated_at
      ) VALUES (?, ?, 'link', ?, ?, ?, '', ?, '{}', 1, 0, 0, 1, ?, 0, ?, ?)
    `).run(
      crypto.randomUUID(),
      profileId,
      "My Website & Portfolio",
      "https://example.com",
      "Edit this link in your Studio dashboard",
      "globe",
      0,
      now,
      now
    );

    db.prepare(`
      INSERT INTO links (
        id, profile_id, type, title, url, subtitle, thumbnail_url, icon,
        style_override_json, is_active, is_pinned, is_nsfw, open_in_new_tab,
        position, click_count, created_at, updated_at
      ) VALUES (?, ?, 'link', ?, ?, ?, '', ?, '{}', 1, 0, 0, 1, ?, 0, ?, ?)
    `).run(
      crypto.randomUUID(),
      profileId,
      "Latest Project or Announcement",
      "https://example.com/latest",
      "Add thumbnails, badges & custom colors",
      "sparkles",
      1,
      now,
      now
    );

    const { token, expiresAt } = createSession(userId);
    const full = getProfileFullForOwner(userId);

    const res = NextResponse.json(
      {
        user: { id: userId, email, createdAt: now },
        ...full,
      },
      { status: 201 }
    );
    return attachSessionCookie(res, token, expiresAt);
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Failed to create account." }, { status: 500 });
  }
}
