import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { LinkrrLogo } from "@/components/LinkrrLogo";
import { ProfileRenderer } from "@/components/ProfileRenderer";
import { getPublicProfileByUsername } from "@/lib/db";
import { RESERVED_USERNAMES } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = getPublicProfileByUsername(username);
  if (!data) {
    return {
      title: `Claim linkrr.com/${username} | linkrr`,
      description: `This linkrr page is available. Claim linkrr.com/${username} for free.`,
    };
  }
  const title =
    data.profile.seoTitle ||
    `${data.profile.displayName || data.profile.username} | linkrr`;
  const description =
    data.profile.seoDescription ||
    data.profile.bio ||
    `Visit ${data.profile.displayName}'s links on linkrr.com/${data.profile.username}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = getPublicProfileByUsername(username);

  if (!data) {
    const clean = username.toLowerCase();
    const isReserved = RESERVED_USERNAMES.has(clean);
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#111110] flex flex-col">
        <header className="px-6 h-[72px] flex items-center justify-between max-w-5xl mx-auto w-full">
          <LinkrrLogo size="md" />
          <Link
            href="/login"
            className="text-sm font-bold text-[#5F5C55] hover:text-[#111110]"
          >
            Log in
          </Link>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center text-center px-5 pb-16 gap-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4FF3F] border border-[#111110]/15 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            {isReserved ? "Page not found" : "Username available!"}
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] max-w-xl">
            linkrr.com/{username}
          </h1>
          <p className="text-base text-[#5F5C55] max-w-md">
            {isReserved
              ? "This URL is reserved by linkrr. Explore templates or create your own custom bio link."
              : "Nobody has claimed this link yet! Grab it right now and build your custom page in minutes."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!isReserved && (
              <Link
                href={`/signup?handle=${encodeURIComponent(clean)}`}
                className="px-6 py-3 rounded-xl bg-[#111110] text-[#D4FF3F] font-extrabold text-sm flex items-center gap-2 hover:opacity-90"
              >
                Claim linkrr.com/{clean}
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-white border border-[#E6E1D8] font-bold text-sm hover:border-[#111110]"
            >
              Back home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <ProfileRenderer
      profile={data.profile}
      links={data.links}
      socialIcons={data.socialIcons}
    />
  );
}
