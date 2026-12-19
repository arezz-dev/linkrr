import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getProfileFullForOwner } from "@/lib/db";
import { StudioApp } from "@/components/studio/StudioApp";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const data = getProfileFullForOwner(user.id);
  if (!data) {
    redirect("/signup");
  }

  return (
    <StudioApp
      userEmail={user.email}
      initialProfile={data.profile}
      initialLinks={data.links}
      initialSocials={data.socialIcons}
    />
  );
}
