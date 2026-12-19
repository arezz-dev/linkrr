"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { LinkItem, TemplateDefinition } from "@/lib/types";
import { normalizeUsername } from "@/lib/utils";
import { ProfileRenderer } from "./ProfileRenderer";

export function ClaimHandleBar({
  dark = false,
  buttonLabel = "Claim your link",
}: {
  dark?: boolean;
  buttonLabel?: string;
}) {
  const router = useRouter();
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const clean = normalizeUsername(raw);
    if (!clean) {
      setStatus("idle");
      setMessage("");
      return;
    }
    if (clean.length < 3) {
      setStatus("taken");
      setMessage("At least 3 characters");
      return;
    }
    setStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/username/check?username=${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (data.available) {
          setStatus("available");
          setMessage(`linkrr.com/${data.username} is yours!`);
        } else {
          setStatus("taken");
          setMessage(data.reason || "Already taken");
        }
      } catch {
        setStatus("idle");
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [raw]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeUsername(raw);
    if (clean) {
      router.push(`/signup?handle=${encodeURIComponent(clean)}`);
    } else {
      router.push("/signup");
    }
  };

  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={submit}
        className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl border-2 transition-shadow ${
          dark
            ? "bg-white/10 border-white/25 backdrop-blur-md"
            : "bg-white border-[#111110] shadow-[4px_4px_0px_#111110]"
        }`}
      >
        <div className="flex items-center flex-1 min-w-0 px-3 py-2">
          <span
            className={`font-bold text-base shrink-0 select-none ${
              dark ? "text-white/60" : "text-[#7A766D]"
            }`}
          >
            linkrr.com/
          </span>
          <input
            type="text"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="your_name"
            aria-label="Choose your linkrr username"
            className={`w-full min-w-0 bg-transparent font-bold text-base focus:outline-none ${
              dark
                ? "text-white placeholder:text-white/35"
                : "text-[#111110] placeholder:text-[#B9B4AA]"
            }`}
          />
          {status === "checking" && (
            <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#7A766D]" />
          )}
          {status === "available" && (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          )}
          {status === "taken" && (
            <XCircle className="w-4 h-4 shrink-0 text-red-500" />
          )}
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
          style={{
            backgroundColor: dark ? "#D4FF3F" : "#111110",
            color: dark ? "#111110" : "#D4FF3F",
          }}
        >
          {buttonLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
      <div className="h-5 mt-2 px-2">
        {message && (
          <p
            className={`text-xs font-semibold ${
              status === "available"
                ? dark
                  ? "text-[#D4FF3F]"
                  : "text-emerald-700"
                : "text-red-500"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

const DEMO_LINKS: LinkItem[] = [
  {
    id: "hero-1",
    profileId: "hero",
    type: "link",
    title: "Watch the New Studio Tour",
    url: "#",
    subtitle: "Behind the scenes + desk setup",
    thumbnailUrl: "",
    icon: "video",
    styleOverride: { badgeText: "NEW", animation: "shimmer" },
    isActive: true,
    isPinned: true,
    isNsfw: false,
    openInNewTab: true,
    scheduledStart: null,
    scheduledEnd: null,
    position: 0,
    clickCount: 0,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "hero-2",
    profileId: "hero",
    type: "link",
    title: "Creator Preset Collection",
    url: "#",
    subtitle: "12 handcrafted presets & LUTs",
    thumbnailUrl: "",
    icon: "sparkles",
    styleOverride: {},
    isActive: true,
    isPinned: false,
    isNsfw: false,
    openInNewTab: true,
    scheduledStart: null,
    scheduledEnd: null,
    position: 1,
    clickCount: 0,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "hero-3",
    profileId: "hero",
    type: "link",
    title: "Weekly Design Newsletter",
    url: "#",
    subtitle: "Join 18,400+ curious makers",
    thumbnailUrl: "",
    icon: "mail",
    styleOverride: {},
    isActive: true,
    isPinned: false,
    isNsfw: false,
    openInNewTab: true,
    scheduledStart: null,
    scheduledEnd: null,
    position: 2,
    clickCount: 0,
    createdAt: "",
    updatedAt: "",
  },
];

export function HeroTemplateShowcase({
  templates,
}: {
  templates: TemplateDefinition[];
}) {
  const featured = templates.slice(0, 6);
  const [activeId, setActiveId] = useState(featured[1]?.id || featured[0]?.id);
  const activeTpl = featured.find((t) => t.id === activeId) || featured[0];

  const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${activeTpl.themeConfig.accentColor}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${
    activeTpl.themeConfig.accentColor.toLowerCase() === "#d4ff3f" ||
    activeTpl.themeConfig.accentColor.toLowerCase() === "#ffe45e" ||
    activeTpl.themeConfig.accentColor.toLowerCase() === "#ffe082"
      ? "#111110"
      : "#FFFFFF"
  }" font-family="system-ui,sans-serif" font-weight="800" font-size="72">RR</text></svg>`;

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Live Phone Frame */}
      <div className="relative w-[312px] h-[590px] rounded-[46px] p-[11px] bg-[#111110] shadow-[0_32px_90px_-20px_rgba(17,17,16,0.42)] ring-1 ring-black/20">
        <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-[92px] h-[22px] rounded-full bg-[#111110] z-30" />
        <div className="w-full h-full rounded-[36px] overflow-y-auto overflow-x-hidden bg-white">
          <ProfileRenderer
            isPreview
            profile={{
              id: "hero",
              username: "your_name",
              displayName: "Jordan Rivera",
              bio: "Digital creator, photographer & maker. Tap below for everything new.",
              avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg)}`,
              bannerUrl: "",
              location: "NYC",
              verified: true,
              themeId: activeTpl.id,
              themeConfig: {
                ...activeTpl.themeConfig,
                pagePaddingTop: 48,
                avatarSize: 78,
                titleSize: 21,
                bioSize: 13,
                buttonPaddingY: 13,
              },
              seoTitle: "",
              seoDescription: "",
              hideBranding: false,
              showShareButton: false,
              socialPosition: "top",
              createdAt: "",
              updatedAt: "",
            }}
            links={DEMO_LINKS}
            socialIcons={[
              { id: "hs1", profileId: "hero", platform: "instagram", url: "#", position: 0, isActive: true },
              { id: "hs2", profileId: "hero", platform: "tiktok", url: "#", position: 1, isActive: true },
              { id: "hs3", profileId: "hero", platform: "youtube", url: "#", position: 2, isActive: true },
              { id: "hs4", profileId: "hero", platform: "spotify", url: "#", position: 3, isActive: true },
            ]}
          />
        </div>
      </div>

      {/* Template Switcher Pills */}
      <div className="flex flex-wrap justify-center gap-2 max-w-sm">
        {featured.map((tpl) => {
          const active = tpl.id === activeTpl.id;
          return (
            <button
              key={tpl.id}
              onClick={() => setActiveId(tpl.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                active
                  ? "bg-[#111110] text-[#D4FF3F] border-[#111110] scale-105"
                  : "bg-white text-[#5F5C55] border-[#E6E1D8] hover:border-[#111110]"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/15"
                style={{
                  backgroundColor:
                    tpl.themeConfig.backgroundType === "solid"
                      ? tpl.themeConfig.backgroundColor
                      : tpl.themeConfig.gradientColor2,
                }}
              />
              {tpl.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
