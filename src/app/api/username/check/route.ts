import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validateUsername } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("username") || "";
  const check = validateUsername(raw);
  if (!check.valid) {
    return NextResponse.json({
      available: false,
      username: check.username,
      reason: check.error,
    });
  }

  const db = getDb();
  const user = await getSessionUser();
  const existing = db
    .prepare("SELECT user_id FROM profiles WHERE username = ? COLLATE NOCASE")
    .get(check.username);

  if (existing && (!user || String(existing.user_id) !== user.id)) {
    return NextResponse.json({
      available: false,
      username: check.username,
      reason: "Already taken. Try another name!",
    });
  }

  return NextResponse.json({
    available: true,
    username: check.username,
    displayUrl: `linkrr.com/${check.username}`,
  });
}
