import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSession,
  verifyPassword,
} from "@/lib/auth";
import { getDb, getProfileFullForOwner } from "@/lib/db";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = getDb();
    const userRow = db
      .prepare("SELECT id, email, password_hash, created_at FROM users WHERE email = ? COLLATE NOCASE")
      .get(email);

    if (!userRow || !verifyPassword(parsed.data.password, String(userRow.password_hash))) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const userId = String(userRow.id);
    const { token, expiresAt } = createSession(userId);
    const full = getProfileFullForOwner(userId);

    const res = NextResponse.json({
      user: {
        id: userId,
        email: String(userRow.email),
        createdAt: String(userRow.created_at),
      },
      ...full,
    });
    return attachSessionCookie(res, token, expiresAt);
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Failed to sign in." }, { status: 500 });
  }
}
