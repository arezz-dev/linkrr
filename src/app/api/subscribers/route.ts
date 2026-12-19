import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getProfileByUserId, getSubscribersForProfile } from "@/lib/db";
import { csvEscape } from "@/lib/utils";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = getProfileByUserId(user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const subscribers = getSubscribersForProfile(profile.id);
  const { searchParams } = new URL(req.url);
  if (searchParams.get("format") === "csv") {
    const header = "email,name,subscribed_at";
    const lines = subscribers.map(
      (s) => `${csvEscape(s.email)},${csvEscape(s.name)},${csvEscape(s.createdAt)}`
    );
    return new NextResponse([header, ...lines].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="linkrr-${profile.username}-subscribers.csv"`,
      },
    });
  }

  return NextResponse.json({ subscribers });
}
