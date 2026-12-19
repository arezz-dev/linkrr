"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Eye,
  LayoutGrid,
  Link2,
  Loader2,
  LogOut,
  Mail,
  Palette,
  QrCode,
  Settings,
  X,
} from "lucide-react";
import type {
  LinkBlockType,
  LinkItem,
  Profile,
  SocialIconItem,
  TemplateDefinition,
  ThemeConfig,
} from "@/lib/types";
import { LinkrrLogo } from "@/components/LinkrrLogo";
import { ProfileRenderer } from "@/components/ProfileRenderer";
import { ShareModal } from "@/components/ShareModal";
import { StudioLinksTab } from "./StudioLinksTab";
import { StudioDesignTab } from "./StudioDesignTab";
import { StudioTemplatesTab } from "./StudioTemplatesTab";
import { StudioAnalyticsTab } from "./StudioAnalyticsTab";
import { StudioAudienceTab } from "./StudioAudienceTab";
import { StudioSettingsTab } from "./StudioSettingsTab";

type TabId = "links" | "design" | "templates" | "analytics" | "audience" | "settings";

export function StudioApp({
  userEmail,
  initialProfile,
  initialLinks,
  initialSocials,
}: {
  userEmail: string;
  initialProfile: Profile;
  initialLinks: LinkItem[];
  initialSocials: SocialIconItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("links");
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [socials, setSocials] = useState<SocialIconItem[]>(initialSocials);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "ok" | "err" } | null>(null);

  const profilePatchRef = useRef<Partial<Profile>>({});
  const profileSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linkTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const linkPatches = useRef<Map<string, Partial<LinkItem>>>(new Map());

  const showToast = useCallback((msg: string, tone: "ok" | "err" = "ok") => {
    setToast({ msg, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 2800);
  }, []);

  // Flush profile changes to backend
  const flushProfileSave = useCallback(async () => {
    const patch = profilePatchRef.current;
    if (Object.keys(patch).length === 0) return;
    profilePatchRef.current = {};
    setSaveState("saving");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Save failed", "err");
      }
      setSaveState("saved");
    } catch {
      showToast("Network error while saving.", "err");
      setSaveState("dirty");
    }
  }, [showToast]);

  const queueProfileUpdate = useCallback(
    (patch: Partial<Profile>) => {
      setProfile((prev) => ({
        ...prev,
        ...patch,
        themeConfig: patch.themeConfig
          ? { ...prev.themeConfig, ...patch.themeConfig }
          : prev.themeConfig,
      }));
      profilePatchRef.current = {
        ...profilePatchRef.current,
        ...patch,
        ...(patch.themeConfig
          ? {
              themeConfig: {
                ...(profilePatchRef.current.themeConfig ?? {}),
                ...patch.themeConfig,
              } as ThemeConfig,
            }
          : {}),
      };
      setSaveState("dirty");
      if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
      profileSaveTimer.current = setTimeout(() => {
        flushProfileSave();
      }, 450);
    },
    [flushProfileSave]
  );

  const handleUpdateTheme = useCallback(
    (themePatch: Partial<ThemeConfig>) => {
      setProfile((prev) => {
        const nextTheme = { ...prev.themeConfig, ...themePatch };
        profilePatchRef.current = {
          ...profilePatchRef.current,
          themeConfig: nextTheme,
        };
        return { ...prev, themeConfig: nextTheme };
      });
      setSaveState("dirty");
      if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
      profileSaveTimer.current = setTimeout(() => {
        flushProfileSave();
      }, 380);
    },
    [flushProfileSave]
  );

  const handleApplyTemplate = useCallback(
    (template: TemplateDefinition) => {
      queueProfileUpdate({
        themeId: template.id,
        themeConfig: { ...template.themeConfig },
      });
      showToast(`Applied "${template.name}" template!`);
    },
    [queueProfileUpdate, showToast]
  );

  const handleAddLink = useCallback(
    async (type: LinkBlockType): Promise<string | null> => {
      const defaults: Record<LinkBlockType, { title: string; url: string; subtitle: string; icon: string }> = {
        link: { title: "New Link", url: "https://", subtitle: "", icon: "link" },
        header: { title: "Section Header", url: "", subtitle: "", icon: "" },
        text: {
          title: "Announcement",
          url: "",
          subtitle: "Share a short update, quote, or welcome note.",
          icon: "",
        },
        email_capture: {
          title: "Join my newsletter",
          url: "",
          subtitle: "Get weekly drops straight in your inbox.",
          icon: "mail",
        },
        embed: { title: "Featured Video", url: "", subtitle: "", icon: "video" },
        countdown: { title: "Big Launch Coming", url: "", subtitle: "", icon: "calendar" },
        divider: { title: "Divider", url: "", subtitle: "", icon: "" },
      };

      try {
        const res = await fetch("/api/links", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            ...defaults[type],
            styleOverride:
              type === "countdown"
                ? {
                    countdownLabel: "Launching in",
                    countdownTarget: new Date(Date.now() + 7 * 86400000).toISOString(),
                  }
                : type === "email_capture"
                  ? { ctaText: "Subscribe", successMessage: "You're on the list!" }
                  : {},
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.link) {
          showToast(data.error || "Could not add block.", "err");
          return null;
        }
        setLinks((prev) => [...prev, data.link]);
        showToast("Block added!");
        return data.link.id as string;
      } catch {
        showToast("Failed to add block.", "err");
        return null;
      }
    },
    [showToast]
  );

  const handleUpdateLink = useCallback(
    (id: string, patch: Partial<LinkItem>) => {
      setLinks((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                ...patch,
                styleOverride: patch.styleOverride
                  ? { ...l.styleOverride, ...patch.styleOverride }
                  : l.styleOverride,
              }
            : l
        )
      );

      const existingPatch = linkPatches.current.get(id) || {};
      linkPatches.current.set(id, {
        ...existingPatch,
        ...patch,
        ...(patch.styleOverride
          ? {
              styleOverride: {
                ...(existingPatch.styleOverride || {}),
                ...patch.styleOverride,
              },
            }
          : {}),
      });

      setSaveState("dirty");
      const prevTimer = linkTimers.current.get(id);
      if (prevTimer) clearTimeout(prevTimer);
      const timer = setTimeout(async () => {
        const payload = linkPatches.current.get(id);
        linkPatches.current.delete(id);
        if (!payload) return;
        setSaveState("saving");
        try {
          const res = await fetch(`/api/links/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) showToast("Failed to save link change.", "err");
          setSaveState("saved");
        } catch {
          showToast("Network error saving link.", "err");
          setSaveState("dirty");
        }
      }, 420);
      linkTimers.current.set(id, timer);
    },
    [showToast]
  );

  const handleDeleteLink = useCallback(
    async (id: string) => {
      setLinks((prev) => prev.filter((l) => l.id !== id));
      try {
        const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
        if (!res.ok) showToast("Could not delete block.", "err");
        else showToast("Block deleted.");
      } catch {
        showToast("Network error deleting block.", "err");
      }
    },
    [showToast]
  );

  const handleReorderLinks = useCallback(
    async (orderedIds: string[]) => {
      setLinks((prev) => {
        const map = new Map(prev.map((l) => [l.id, l]));
        return orderedIds
          .map((id, i) => {
            const item = map.get(id);
            return item ? { ...item, position: i } : null;
          })
          .filter(Boolean) as LinkItem[];
      });
      setSaveState("saving");
      try {
        await fetch("/api/links/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderedIds }),
        });
        setSaveState("saved");
      } catch {
        showToast("Could not save order.", "err");
      }
    },
    [showToast]
  );

  const handleSaveSocials = useCallback(
    async (nextItems: SocialIconItem[]) => {
      setSocials(nextItems);
      setSaveState("saving");
      try {
        const res = await fetch("/api/socials", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: nextItems.map((s) => ({
              id: s.id,
              platform: s.platform,
              url: s.url,
              isActive: s.isActive,
            })),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setSocials(data.socialIcons || nextItems);
        }
        setSaveState("saved");
      } catch {
        showToast("Failed to save social icons.", "err");
      }
    },
    [showToast]
  );

  const copyUrl = async () => {
    const liveUrl = `${window.location.origin}/${profile.username}`;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      showToast(`Copied ${liveUrl}!`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Copy failed.", "err");
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  useEffect(() => {
    return () => {
      if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
      linkTimers.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "links", label: "Links", icon: <Link2 className="w-4 h-4" /> },
    { id: "design", label: "Design", icon: <Palette className="w-4 h-4" /> },
    { id: "templates", label: "Templates", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "audience", label: "Audience", icon: <Mail className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  const { userId: _omitUser, ...publicProfile } = profile;

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#111110] flex flex-col">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white border-b border-[#E6E1D8] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <LinkrrLogo size="sm" href="/" />
          <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FAF8F4] border border-[#E6E1D8] text-[#5F5C55]">
            {saveState === "saving" ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Saving...
              </>
            ) : saveState === "dirty" ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Unsaved
              </>
            ) : (
              <>
                <Check className="w-3 h-3 text-emerald-600" />
                Saved
              </>
            )}
          </div>
        </div>

        {/* Center Nav Tabs (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D8]">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                tab === item.id
                  ? "bg-[#111110] text-[#D4FF3F] shadow-sm"
                  : "text-[#5F5C55] hover:text-[#111110]"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={copyUrl}
            className="hidden sm:flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] hover:border-[#111110] text-xs font-bold transition-colors cursor-pointer max-w-[210px]"
            title="Copy live profile URL"
          >
            <span className="truncate">linkrr.com/{profile.username}</span>
            <span className="w-6 h-6 rounded-lg bg-white border border-[#E6E1D8] flex items-center justify-center shrink-0">
              {copied ? (
                <Check className="w-3 h-3 text-emerald-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="p-2 rounded-xl border border-[#E6E1D8] bg-white hover:border-[#111110] cursor-pointer"
            title="Share & QR Code"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <a
            href={`/${profile.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold flex items-center gap-1.5 hover:opacity-90"
          >
            <span className="hidden sm:inline">Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={logout}
            className="p-2 rounded-xl border border-[#E6E1D8] bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="lg:hidden flex items-center gap-1 overflow-x-auto px-3 py-2 bg-white border-b border-[#E6E1D8]">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer ${
              tab === item.id
                ? "bg-[#111110] text-[#D4FF3F]"
                : "text-[#5F5C55] bg-[#FAF8F4]"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Split-Pane Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-6 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Editor Panel */}
        <div className="lg:col-span-7 xl:col-span-7 min-w-0">
          {tab === "links" && (
            <StudioLinksTab
              profile={profile}
              links={links}
              socialIcons={socials}
              onUpdateProfile={queueProfileUpdate}
              onAddLink={handleAddLink}
              onUpdateLink={handleUpdateLink}
              onDeleteLink={handleDeleteLink}
              onReorderLinks={handleReorderLinks}
              onSaveSocials={handleSaveSocials}
              onToast={showToast}
            />
          )}
          {tab === "design" && (
            <StudioDesignTab
              profile={profile}
              onUpdateProfile={queueProfileUpdate}
              onUpdateTheme={handleUpdateTheme}
              onToast={showToast}
            />
          )}
          {tab === "templates" && (
            <StudioTemplatesTab
              profile={profile}
              onApplyTemplate={handleApplyTemplate}
            />
          )}
          {tab === "analytics" && <StudioAnalyticsTab />}
          {tab === "audience" && <StudioAudienceTab onToast={showToast} />}
          {tab === "settings" && (
            <StudioSettingsTab
              userEmail={userEmail}
              profile={profile}
              links={links}
              socialIcons={socials}
              onUpdateProfile={queueProfileUpdate}
              onToast={showToast}
            />
          )}
        </div>

        {/* Right Live Mobile Preview (Sticky Desktop) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 sticky top-24 flex-col items-center gap-3 pb-10">
          <div className="relative w-[332px] h-[660px] rounded-[48px] p-[11px] bg-[#111110] shadow-[0_32px_80px_-24px_rgba(17,17,16,0.45)] ring-1 ring-black/15">
            <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-[96px] h-[24px] rounded-full bg-[#111110] z-30" />
            <div className="w-full h-full rounded-[38px] overflow-y-auto overflow-x-hidden bg-white">
              <ProfileRenderer
                isPreview
                profile={publicProfile}
                links={links}
                socialIcons={socials}
              />
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#7A766D]">
            Live Preview · linkrr.com/{profile.username}
          </span>
        </aside>
      </main>

      {/* Mobile Floating Preview Trigger */}
      <button
        type="button"
        onClick={() => setMobilePreviewOpen(true)}
        className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-full bg-[#111110] text-[#D4FF3F] font-extrabold text-xs shadow-2xl flex items-center gap-2 cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        Preview
      </button>

      {/* Mobile Fullscreen Preview Modal */}
      {mobilePreviewOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/70 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-[#111110] text-white">
            <span className="text-xs font-bold">
              linkrr.com/{profile.username}
            </span>
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="p-1.5 rounded-lg bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <ProfileRenderer
              isPreview
              profile={publicProfile}
              links={links}
              socialIcons={socials}
            />
          </div>
        </div>
      )}

      {/* Share & QR Modal */}
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        username={profile.username}
        displayName={profile.displayName}
        accentColor={profile.themeConfig.accentColor}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl text-xs font-extrabold shadow-xl border ${
            toast.tone === "err"
              ? "bg-red-600 text-white border-red-700"
              : "bg-[#111110] text-[#D4FF3F] border-black"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
