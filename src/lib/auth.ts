import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb, hashPasswordSync } from "./db";

export const SESSION_COOKIE_NAME = "linkrr_session";
const SESSION_DAYS = 30;

export function hashPassword(password: string): string {
  return hashPasswordSync(password);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = (storedHash || "").split(":");
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createSession(userId: string): { token: string; expiresAt: Date } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86400000);

  db.prepare(
    "INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), tokenHash, userId, expiresAt.toISOString(), now.toISOString());

  return { token, expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  token: string,
  expiresAt: Date
): NextResponse {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.FORCE_SECURE_COOKIE === "true",
    path: "/",
    expires: expiresAt,
  });
  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.FORCE_SECURE_COOKIE === "true",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function deleteCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return;
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export interface SessionUser {
  id: string;
  email: string;
  createdAt: string;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getDb();
    const tokenHash = hashToken(token);
    const row = db
      .prepare(`
        SELECT u.id, u.email, u.created_at, s.expires_at, s.id as session_id
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?
      `)
      .get(tokenHash);

    if (!row) return null;
    if (Date.parse(String(row.expires_at)) < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE id = ?").run(String(row.session_id));
      return null;
    }

    return {
      id: String(row.id),
      email: String(row.email),
      createdAt: String(row.created_at),
    };
  } catch {
    return null;
  }
}

export function getSafeUserAgentHash(userAgent: string): string {
  return crypto
    .createHash("sha256")
    .update(userAgent || "unknown")
    .digest("hex")
    .slice(0, 16);
}
