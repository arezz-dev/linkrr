"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  ImagePlus,
  LayoutTemplate,
  Link2,
  Mail,
  Minus,
  MousePointerClick,
  Pin,
  Plus,
  Sparkles,
  Timer,
  Trash2,
  Type,
  Video,
  X,
} from "lucide-react";
import type {
  LinkBlockType,
  LinkItem,
  LinkLayout,
  LinkAnimation,
  Profile,
  SocialIconItem,
  SocialPlatform,
} from "@/lib/types";
import { SOCIAL_PLATFORMS } from "@/lib/templates";
import { ICON_CHOICES, LinkIcon } from "@/components/LinkIcon";
import { SocialGlyph } from "@/components/SocialGlyph";

async function uploadImageFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}

export function StudioLinksTab({
  profile,
  links,
  socialIcons,
  onUpdateProfile,
  onAddLink,
  onUpdateLink,
  onDeleteLink,
  onReorderLinks,
  onSaveSocials,
  onToast,
}: {
  profile: Profile;
  links: LinkItem[];
  socialIcons: SocialIconItem[];
  onUpdateProfile: (patch: Partial<Profile>) => void;
  onAddLink: (type: LinkBlockType) => Promise<string | null>;
  onUpdateLink: (id: string, patch: Partial<LinkItem>) => void;
  onDeleteLink: (id: string) => void;
  onReorderLinks: (orderedIds: string[]) => void;
  onSaveSocials: (items: SocialIconItem[]) => void;
  onToast: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [newSocialPlatform, setNewSocialPlatform] = useState<SocialPlatform>("instagram");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageFile(file);
      onUpdateProfile({ avatarUrl: url });
      onToast("Avatar updated!");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Upload failed", "err");
    } finally {
      e.target.value = "";
    }
  };

  const handleThumbUpload = async (linkId: string, file: File) => {
    try {
      const url = await uploadImageFile(file);
      onUpdateLink(linkId, { thumbnailUrl: url });
      onToast("Thumbnail uploaded!");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Upload failed", "err");
    }
  };

  const addBlock = async (type: LinkBlockType) => {
    const createdId = await onAddLink(type);
    if (createdId) setExpandedId(createdId);
  };

  const moveLink = (from: number, to: number) => {
    if (to < 0 || to >= links.length || from === to) return;
    const next = [...links];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorderLinks(next.map((l) => l.id));
  };

  const duplicateLink = async (link: LinkItem) => {
    const id = await onAddLink(link.type);
    if (id) {
      onUpdateLink(id, {
        title: `${link.title} (Copy)`,
        url: link.url,
        subtitle: link.subtitle,
        icon: link.icon,
        thumbnailUrl: link.thumbnailUrl,
        styleOverride: link.styleOverride,
      });
      setExpandedId(id);
    }
  };

  const addSocial = () => {
    if (!newSocialUrl.trim()) {
      onToast("Enter a username or URL first.", "err");
      return;
    }
    const next: SocialIconItem[] = [
      ...socialIcons,
      {
        id: crypto.randomUUID(),
        profileId: profile.id,
        platform: newSocialPlatform,
        url: newSocialUrl.trim(),
        position: socialIcons.length,
        isActive: true,
      },
    ];
    onSaveSocials(next);
    setNewSocialUrl("");
  };

  const removeSocial = (id: string) => {
    onSaveSocials(socialIcons.filter((s) => s.id !== id));
  };

  const toggleSocial = (id: string) => {
    onSaveSocials(
      socialIcons.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const blockButtons: Array<{ type: LinkBlockType; label: string; icon: React.ReactNode }> = [
    { type: "link", label: "Link", icon: <Link2 className="w-4 h-4" /> },
    { type: "header", label: "Header", icon: <Type className="w-4 h-4" /> },
    { type: "text", label: "Text", icon: <LayoutTemplate className="w-4 h-4" /> },
    { type: "email_capture", label: "Email Form", icon: <Mail className="w-4 h-4" /> },
    { type: "embed", label: "Embed", icon: <Video className="w-4 h-4" /> },
    { type: "countdown", label: "Countdown", icon: <Timer className="w-4 h-4" /> },
    { type: "divider", label: "Divider", icon: <Minus className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Profile Quick Card */}
      <section className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-4">
        <div className="flex items-start gap-4">
          <div className="relative group shrink-0">
            <img
              src={profile.avatarUrl}
              alt={profile.displayName || profile.username}
              className="w-18 h-18 rounded-2xl object-cover border border-[#E6E1D8] bg-[#FAF8F4]"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute inset-0 rounded-2xl bg-black/55 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-bold gap-0.5"
            >
              <ImagePlus className="w-4 h-4" />
              Change
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={profile.displayName}
                onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
                placeholder="Display Name"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-extrabold focus:outline-none focus:border-[#111110]"
              />
              <button
                type="button"
                onClick={() => onUpdateProfile({ verified: !profile.verified })}
                title="Toggle verified badge"
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  profile.verified
                    ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                    : "bg-[#FAF8F4] text-[#7A766D] border-[#E6E1D8]"
                }`}
              >
                <BadgeCheck className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => onUpdateProfile({ location: e.target.value })}
              placeholder="Location (optional, e.g. London · Remote)"
              className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-medium focus:outline-none focus:border-[#111110]"
            />
          </div>
        </div>

        <textarea
          rows={2}
          value={profile.bio}
          onChange={(e) => onUpdateProfile({ bio: e.target.value })}
          placeholder="Write a short, punchy bio..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm resize-none focus:outline-none focus:border-[#111110]"
        />
      </section>

      {/* Add Block Bar */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#5F5C55]">
            Add block
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => addBlock("link")}
            className="col-span-2 sm:col-span-1 py-2.5 px-3 rounded-2xl bg-[#111110] text-[#D4FF3F] font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Link
          </button>
          {blockButtons.slice(1).map((btn) => (
            <button
              key={btn.type}
              type="button"
              onClick={() => addBlock(btn.type)}
              className="py-2.5 px-3 rounded-2xl bg-white border border-[#E6E1D8] hover:border-[#111110] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {btn.icon}
              {btn.label}
            </button>
          ))}
        </div>
      </section>

      {/* Links List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#5F5C55]">
            Your blocks ({links.length})
          </h3>
          <span className="text-[11px] font-medium text-[#7A766D]">
            Drag handle or arrows to reorder
          </span>
        </div>

        {links.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D6D0C5] bg-white/60 py-12 text-center space-y-2">
            <Sparkles className="w-6 h-6 mx-auto text-[#7A766D]" />
            <p className="font-bold text-sm">No links yet</p>
            <p className="text-xs text-[#7A766D]">
              Hit &ldquo;Add Link&rdquo; above to add your first destination.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {links.map((link, idx) => {
              const isOpen = expandedId === link.id;
              return (
                <div
                  key={link.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveLink(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                  className={`rounded-2xl bg-white border transition-all ${
                    dragIdx === idx
                      ? "opacity-50 border-[#111110]"
                      : isOpen
                        ? "border-[#111110] shadow-md"
                        : "border-[#E6E1D8] hover:border-[#C7C0B3]"
                  }`}
                >
                  {/* Row Header */}
                  <div className="flex items-center gap-2 p-3">
                    <div
                      className="cursor-grab active:cursor-grabbing text-[#9A958B] hover:text-[#111110] p-1"
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : link.id)}
                      className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center shrink-0 text-[#5F5C55]">
                        <LinkIcon
                          name={
                            link.type === "embed"
                              ? "video"
                              : link.type === "email_capture"
                                ? "mail"
                                : link.type === "countdown"
                                  ? "calendar"
                                  : link.icon || "link"
                          }
                          className="w-4 h-4"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold truncate">
                            {link.type === "divider"
                              ? "— Divider —"
                              : link.title || "Untitled block"}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#FAF8F4] text-[#7A766D] border border-[#ECE8E0] shrink-0">
                            {link.type.replace("_", " ")}
                          </span>
                          {link.isPinned && (
                            <Pin className="w-3 h-3 text-amber-600 shrink-0" />
                          )}
                        </div>
                        {link.url && link.type !== "divider" && (
                          <div className="text-[11px] text-[#7A766D] truncate">
                            {link.url}
                          </div>
                        )}
                      </div>
                    </button>

                    {link.type === "link" && (
                      <span
                        className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#5F5C55] px-2 py-1 rounded-lg bg-[#FAF8F4]"
                        title="Total clicks"
                      >
                        <MousePointerClick className="w-3 h-3" />
                        {link.clickCount}
                      </span>
                    )}

                    {/* Active toggle */}
                    <button
                      type="button"
                      onClick={() => onUpdateLink(link.id, { isActive: !link.isActive })}
                      aria-label="Toggle visibility"
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                        link.isActive ? "bg-[#111110]" : "bg-[#DDD8CE]"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full transition-transform ${
                          link.isActive
                            ? "translate-x-4 bg-[#D4FF3F]"
                            : "translate-x-0 bg-white"
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : link.id)}
                      className="p-1.5 rounded-lg hover:bg-[#FAF8F4] text-[#5F5C55] cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Expanded Editor */}
                  {isOpen && (
                    <div className="px-4 pb-4 pt-3 border-t border-[#F0ECE4] space-y-4">
                      {link.type !== "divider" && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                              Title
                            </label>
                            <input
                              type="text"
                              value={link.title}
                              onChange={(e) =>
                                onUpdateLink(link.id, { title: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-semibold focus:outline-none focus:border-[#111110]"
                            />
                          </div>

                          {(link.type === "link" ||
                            link.type === "embed" ||
                            link.type === "countdown") && (
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                {link.type === "embed"
                                  ? "YouTube / Spotify / Vimeo URL"
                                  : "Destination URL"}
                              </label>
                              <input
                                type="text"
                                value={link.url}
                                onChange={(e) =>
                                  onUpdateLink(link.id, { url: e.target.value })
                                }
                                placeholder="https://..."
                                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm focus:outline-none focus:border-[#111110]"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {(link.type === "link" ||
                        link.type === "text" ||
                        link.type === "email_capture" ||
                        link.type === "countdown") && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                            Subtitle / Description
                          </label>
                          <input
                            type="text"
                            value={link.subtitle}
                            onChange={(e) =>
                              onUpdateLink(link.id, { subtitle: e.target.value })
                            }
                            placeholder="Optional short note beneath the title"
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs focus:outline-none focus:border-[#111110]"
                          />
                        </div>
                      )}

                      {link.type === "divider" && (
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                            Divider Style
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {(["solid", "dashed", "dotted", "glow", "space"] as const).map(
                              (ds) => (
                                <button
                                  key={ds}
                                  type="button"
                                  onClick={() =>
                                    onUpdateLink(link.id, {
                                      styleOverride: {
                                        ...link.styleOverride,
                                        dividerStyle: ds,
                                      },
                                    })
                                  }
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border cursor-pointer ${
                                    (link.styleOverride?.dividerStyle || "solid") === ds
                                      ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                                      : "bg-[#FAF8F4] border-[#E6E1D8]"
                                  }`}
                                >
                                  {ds}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {link.type === "countdown" && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                              Countdown Label
                            </label>
                            <input
                              type="text"
                              value={link.styleOverride?.countdownLabel || ""}
                              onChange={(e) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    countdownLabel: e.target.value,
                                  },
                                })
                              }
                              placeholder="Launching in"
                              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                              Target Date & Time
                            </label>
                            <input
                              type="datetime-local"
                              value={
                                link.styleOverride?.countdownTarget
                                  ? link.styleOverride.countdownTarget.slice(0, 16)
                                  : ""
                              }
                              onChange={(e) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    countdownTarget: e.target.value
                                      ? new Date(e.target.value).toISOString()
                                      : undefined,
                                  },
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {link.type === "email_capture" && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                              Button Text
                            </label>
                            <input
                              type="text"
                              value={link.styleOverride?.ctaText || ""}
                              onChange={(e) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    ctaText: e.target.value,
                                  },
                                })
                              }
                              placeholder="Subscribe"
                              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                              Success Message
                            </label>
                            <input
                              type="text"
                              value={link.styleOverride?.successMessage || ""}
                              onChange={(e) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    successMessage: e.target.value,
                                  },
                                })
                              }
                              placeholder="Thanks for subscribing!"
                              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {/* Rich link customization */}
                      {link.type === "link" && (
                        <>
                          <div className="grid sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                Layout
                              </label>
                              <div className="grid grid-cols-4 gap-1.5">
                                {(["classic", "compact", "card", "featured"] as LinkLayout[]).map(
                                  (layout) => (
                                    <button
                                      key={layout}
                                      type="button"
                                      onClick={() =>
                                        onUpdateLink(link.id, {
                                          styleOverride: {
                                            ...link.styleOverride,
                                            layout,
                                          },
                                        })
                                      }
                                      className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border cursor-pointer ${
                                        (link.styleOverride?.layout || "classic") === layout
                                          ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                                          : "bg-[#FAF8F4] border-[#E6E1D8]"
                                      }`}
                                    >
                                      {layout}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                Highlight Animation
                              </label>
                              <select
                                value={link.styleOverride?.animation || "none"}
                                onChange={(e) =>
                                  onUpdateLink(link.id, {
                                    styleOverride: {
                                      ...link.styleOverride,
                                      animation: e.target.value as LinkAnimation,
                                    },
                                  })
                                }
                                className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-semibold"
                              >
                                <option value="none">None</option>
                                <option value="shimmer">Shimmer Sweep</option>
                                <option value="pulse">Pulse</option>
                                <option value="bounce">Soft Bounce</option>
                                <option value="wiggle">Attention Wiggle</option>
                                <option value="glow">Glow Pulse</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                Icon
                              </label>
                              <select
                                value={link.icon || ""}
                                onChange={(e) =>
                                  onUpdateLink(link.id, { icon: e.target.value })
                                }
                                className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-semibold"
                              >
                                {ICON_CHOICES.map((ic) => (
                                  <option key={ic.id || "none"} value={ic.id}>
                                    {ic.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                Badge Pill
                              </label>
                              <input
                                type="text"
                                value={link.styleOverride?.badgeText || ""}
                                onChange={(e) =>
                                  onUpdateLink(link.id, {
                                    styleOverride: {
                                      ...link.styleOverride,
                                      badgeText: e.target.value.slice(0, 16),
                                    },
                                  })
                                }
                                placeholder="NEW, HOT, LIVE..."
                                className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                                Thumbnail
                              </label>
                              <div className="flex items-center gap-1.5">
                                <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] hover:border-[#111110] text-xs font-bold text-center cursor-pointer truncate">
                                  {link.thumbnailUrl ? "Replace image" : "Upload image"}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleThumbUpload(link.id, f);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                                {link.thumbnailUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateLink(link.id, { thumbnailUrl: "" })
                                    }
                                    className="p-1.5 rounded-lg border border-[#E6E1D8] hover:bg-red-50 text-red-600 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Per-link color overrides */}
                          <div className="grid grid-cols-3 gap-3">
                            <ColorOverrideField
                              label="Custom BG"
                              value={link.styleOverride?.bgColor || ""}
                              onChange={(v) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    bgColor: v || undefined,
                                  },
                                })
                              }
                            />
                            <ColorOverrideField
                              label="Custom Text"
                              value={link.styleOverride?.textColor || ""}
                              onChange={(v) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    textColor: v || undefined,
                                  },
                                })
                              }
                            />
                            <ColorOverrideField
                              label="Badge BG"
                              value={link.styleOverride?.badgeColor || ""}
                              onChange={(v) =>
                                onUpdateLink(link.id, {
                                  styleOverride: {
                                    ...link.styleOverride,
                                    badgeColor: v || undefined,
                                  },
                                })
                              }
                            />
                          </div>
                        </>
                      )}

                      {/* Footer action row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0ECE4]">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveLink(idx, idx - 1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg border border-[#E6E1D8] hover:bg-[#FAF8F4] disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLink(idx, idx + 1)}
                            disabled={idx === links.length - 1}
                            className="p-1.5 rounded-lg border border-[#E6E1D8] hover:bg-[#FAF8F4] disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateLink(link.id, { isPinned: !link.isPinned })
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                              link.isPinned
                                ? "bg-amber-50 border-amber-400 text-amber-800"
                                : "border-[#E6E1D8] hover:bg-[#FAF8F4]"
                            }`}
                          >
                            <Pin className="w-3 h-3" />
                            {link.isPinned ? "Pinned" : "Pin"}
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateLink(link)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#E6E1D8] hover:bg-[#FAF8F4] text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            Duplicate
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteLink(link.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Social Icons Manager */}
      <section className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-sm">Social Icons</h3>
            <p className="text-xs text-[#7A766D]">
              Quick icon bar displayed above or below your links.
            </p>
          </div>
          <div className="flex rounded-xl border border-[#E6E1D8] p-0.5 bg-[#FAF8F4]">
            {(["top", "bottom"] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => onUpdateProfile({ socialPosition: pos })}
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  profile.socialPosition === pos
                    ? "bg-[#111110] text-[#D4FF3F]"
                    : "text-[#5F5C55]"
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={newSocialPlatform}
            onChange={(e) => setNewSocialPlatform(e.target.value as SocialPlatform)}
            className="px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-bold"
          >
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newSocialUrl}
            onChange={(e) => setNewSocialUrl(e.target.value)}
            placeholder={
              SOCIAL_PLATFORMS.find((p) => p.id === newSocialPlatform)?.placeholder ||
              "URL or @handle"
            }
            className="flex-1 px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs focus:outline-none focus:border-[#111110]"
          />
          <button
            type="button"
            onClick={addSocial}
            className="px-4 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold cursor-pointer shrink-0"
          >
            Add
          </button>
        </div>

        {socialIcons.length > 0 && (
          <div className="space-y-2">
            {socialIcons.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#ECE8E0]"
              >
                <span className="w-7 h-7 rounded-lg bg-white border border-[#E6E1D8] flex items-center justify-center shrink-0">
                  <SocialGlyph platform={s.platform} className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-bold capitalize w-20 shrink-0">
                  {s.platform}
                </span>
                <span className="text-xs text-[#5F5C55] flex-1 truncate">{s.url}</span>
                <button
                  type="button"
                  onClick={() => toggleSocial(s.id)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full cursor-pointer ${
                    s.isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-neutral-200 text-neutral-600"
                  }`}
                >
                  {s.isActive ? "Shown" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => removeSocial(s.id)}
                  className="p-1 text-[#7A766D] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ColorOverrideField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A766D] flex items-center justify-between">
        <span>{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[9px] text-red-500 hover:underline cursor-pointer"
          >
            clear
          </button>
        )}
      </label>
      <label className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] cursor-pointer">
        <input
          type="color"
          value={value || "#111110"}
          onChange={(e) => onChange(e.target.value)}
          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
        />
        <span className="text-[11px] font-mono truncate text-[#5F5C55]">
          {value || "theme"}
        </span>
      </label>
    </div>
  );
}
