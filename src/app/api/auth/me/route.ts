import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getProfileFullForOwner } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, profile: null }, { status: 200 });
  }
  const full = getProfileFullForOwner(user.id);
  return NextResponse.json({
    user,
    ...full,
  });
}
