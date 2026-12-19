import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAnalyticsForProfile, getProfileByUserId } from "@/lib/db";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "30d";
  const summary = getAnalyticsForProfile(profile.id, range);
  return NextResponse.json(summary);
}
