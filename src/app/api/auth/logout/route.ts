import { NextResponse } from "next/server";
import { clearSessionCookie, deleteCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteCurrentSession();
    const res = NextResponse.json({ ok: true });
    return clearSessionCookie(res);
  } catch {
    const res = NextResponse.json({ ok: true });
    return clearSessionCookie(res);
  }
}
