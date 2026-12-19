import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSafeUserAgentHash } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { detectDeviceType } from "@/lib/utils";

const trackSchema = z.object({
  username: z.string().min(1).max(40),
  eventType: z.enum(["page_view", "link_click", "social_click"]),
  linkId: z.string().optional().nullable(),
  referrer: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const rawText = await req.text();
    const body = rawText ? JSON.parse(rawText) : {};
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event." }, { status: 400 });
    }

    const db = getDb();
    const profile = db
      .prepare("SELECT id FROM profiles WHERE username = ? COLLATE NOCASE")
      .get(parsed.data.username.trim().toLowerCase());
    if (!profile) {
      return NextResponse.json({ ok: true });
    }

    const profileId = String(profile.id);
    const now = new Date().toISOString();
    const ua = req.headers.get("user-agent") || "";
    const referrer = parsed.data.referrer || req.headers.get("referer") || "direct";

    let validLinkId: string | null = null;
    if (parsed.data.eventType === "link_click" && parsed.data.linkId) {
      const linkRow = db
        .prepare("SELECT id FROM links WHERE id = ? AND profile_id = ?")
        .get(parsed.data.linkId, profileId);
      if (linkRow) {
        validLinkId = String(linkRow.id);
        db.prepare("UPDATE links SET click_count = click_count + 1 WHERE id = ?").run(
          validLinkId
        );
      }
    }

    db.prepare(`
      INSERT INTO analytics_events (
        id, profile_id, link_id, event_type, referrer, device_type, user_agent_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      profileId,
      validLinkId,
      parsed.data.eventType,
      referrer.slice(0, 300),
      detectDeviceType(ua),
      getSafeUserAgentHash(ua),
      now
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
