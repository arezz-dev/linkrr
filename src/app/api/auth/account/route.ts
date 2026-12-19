import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clearSessionCookie,
  getSessionUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

const updateAccountSchema = z.object({
  email: z.string().email().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(128).optional(),
});

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = updateAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();

    if (parsed.data.email && parsed.data.email.toLowerCase() !== user.email.toLowerCase()) {
      const nextEmail = parsed.data.email.trim().toLowerCase();
      const taken = db
        .prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE AND id != ?")
        .get(nextEmail, user.id);
      if (taken) {
        return NextResponse.json({ error: "Email is already in use." }, { status: 409 });
      }
      db.prepare("UPDATE users SET email = ?, updated_at = ? WHERE id = ?").run(
        nextEmail,
        now,
        user.id
      );
    }

    if (parsed.data.newPassword) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to set a new password." },
          { status: 400 }
        );
      }
      const row = db
        .prepare("SELECT password_hash FROM users WHERE id = ?")
        .get(user.id);
      if (!row || !verifyPassword(parsed.data.currentPassword, String(row.password_hash))) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 403 }
        );
      }
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
        hashPassword(parsed.data.newPassword),
        now,
        user.id
      );
    }

    const updated = db
      .prepare("SELECT id, email, created_at FROM users WHERE id = ?")
      .get(user.id);
    return NextResponse.json({
      user: {
        id: String(updated?.id),
        email: String(updated?.email),
        createdAt: String(updated?.created_at),
      },
    });
  } catch (err) {
    console.error("Account update error:", err);
    return NextResponse.json({ error: "Failed to update account." }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
  const res = NextResponse.json({ ok: true });
  return clearSessionCookie(res);
}
