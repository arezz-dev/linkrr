import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId } from "@/lib/db";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const { id } = await context.params;
  const db = getDb();
  const res = db
    .prepare("DELETE FROM email_subscribers WHERE id = ? AND profile_id = ?")
    .run(id, profile.id);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
