import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, getProfileByUserId } from "@/lib/db";

const reorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1).max(200),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid link order." }, { status: 400 });
    }

    const db = getDb();
    const stmt = db.prepare(
      "UPDATE links SET position = ?, updated_at = ? WHERE id = ? AND profile_id = ?"
    );
    const now = new Date().toISOString();
    parsed.data.orderedIds.forEach((id, index) => {
      stmt.run(index, now, id, profile.id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Reorder error:", err);
    return NextResponse.json({ error: "Failed to reorder links." }, { status: 500 });
  }
}
