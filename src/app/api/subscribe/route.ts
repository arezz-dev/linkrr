import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSafeUserAgentHash } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { detectDeviceType } from "@/lib/utils";

const subscribeSchema = z.object({
  username: z.string().min(1).max(40),
  email: z.string().email("Please enter a valid email address."),
  name: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const db = getDb();
    const profile = db
      .prepare("SELECT id FROM profiles WHERE username = ? COLLATE NOCASE")
      .get(parsed.data.username.trim().toLowerCase());
    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const now = new Date().toISOString();
    const email = parsed.data.email.trim().toLowerCase();
    const name = (parsed.data.name || "").trim();

    db.prepare(`
      INSERT INTO email_subscribers (id, profile_id, email, name, created_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(profile_id, email) DO UPDATE SET name = CASE WHEN excluded.name != '' THEN excluded.name ELSE name END
    `).run(crypto.randomUUID(), String(profile.id), email, name, now);

    const ua = req.headers.get("user-agent") || "";
    const ref = req.headers.get("referer") || "direct";
    db.prepare(`
      INSERT INTO analytics_events (id, profile_id, link_id, event_type, referrer, device_type, user_agent_hash, created_at)
      VALUES (?, ?, NULL, 'email_signup', ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      String(profile.id),
      ref,
      detectDeviceType(ua),
      getSafeUserAgentHash(ua),
      now
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Subscribe error:", err);
    return NextResponse.json({ error: "Failed to subscribe." }, { status: 500 });
  }
}
