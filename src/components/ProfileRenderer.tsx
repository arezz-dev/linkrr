"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  MapPin,
  Pin,
  Share2,
} from "lucide-react";
import type {
  LinkItem,
  Profile,
  SocialIconItem,
  ThemeConfig,
} from "@/lib/types";
import { getFontCss, SOCIAL_PLATFORMS } from "@/lib/templates";
import {
  cn,
  getEmbedInfo,
  hexToRgba,
  isLinkVisibleNow,
  normalizeDomainHref,
  safeUrl,
  sanitizeCustomCss,
} from "@/lib/utils";
import { LinkIcon } from "./LinkIcon";
import { SocialGlyph } from "./SocialGlyph";
import { ShareModal } from "./ShareModal";

function buildBackgroundStyle(theme: ThemeConfig): React.CSSProperties {
  const style: React.CSSProperties = {
    backgroundColor: theme.backgroundColor || "#FAF8F4",
  };

  if (theme.backgroundType === "gradient" || theme.backgroundType === "animated-gradient") {
    if (theme.gradientRadial) {
      style.backgroundImage = `radial-gradient(circle at 50% 15%, ${theme.gradientColor1} 0%, ${theme.gradientColor2} 48%, ${theme.gradientColor3} 100%)`;
    } else {
      style.backgroundImage = `linear-gradient(${theme.gradientAngle}deg, ${theme.gradientColor1} 0%, ${theme.gradientColor2} 50%, ${theme.gradientColor3} 100%)`;
    }
  } else if (theme.backgroundType === "pattern") {
    const c = hexToRgba(theme.patternColor || "#111110", theme.patternOpacity ?? 0.08);
    switch (theme.patternType) {
      case "dots":
        style.backgroundImage = `radial-gradient(${c} 1.5px, transparent 1.5px)`;
        style.backgroundSize = "22px 22px";
        break;
      case "grid":
        style.backgroundImage = `linear-gradient(to right, ${c} 1px, transparent 1px), linear-gradient(to bottom, ${c} 1px, transparent 1px)`;
        style.backgroundSize = "28px 28px";
        break;
      case "diagonal":
        style.backgroundImage = `repeating-linear-gradient(45deg, ${c}, ${c} 1px, transparent 1px, transparent 14px)`;
        break;
      case "stripes":
        style.backgroundImage = `repeating-linear-gradient(0deg, ${c}, ${c} 1px, transparent 1px, transparent 10px)`;
        break;
      case "cross":
        style.backgroundImage = `linear-gradient(to right, ${c} 1px, transparent 1px), linear-gradient(to bottom, ${c} 1px, transparent 1px)`;
        style.backgroundSize = "36px 36px";
        break;
      case "checker":
        style.backgroundImage = `linear-gradient(45deg, ${c} 25%, transparent 25%), linear-gradient(-45deg, ${c} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${c} 75%), linear-gradient(-45deg, transparent 75%, ${c} 75%)`;
        style.backgroundSize = "28px 28px";
        style.backgroundPosition = "0 0, 0 14px, 14px -14px, -14px 0px";
        break;
      case "waves":
        style.backgroundImage = `radial-gradient(circle at 100% 50%, transparent 20%, ${c} 21%, ${c} 24%, transparent 25%), radial-gradient(circle at 0% 50%, transparent 20%, ${c} 21%, ${c} 24%, transparent 25%)`;
        style.backgroundSize = "48px 48px";
        break;
      case "mesh":
        style.backgroundImage = `radial-gradient(at 15% 20%, ${hexToRgba(theme.gradientColor1, 0.45)} 0px, transparent 55%), radial-gradient(at 85% 15%, ${hexToRgba(theme.gradientColor2, 0.4)} 0px, transparent 50%), radial-gradient(at 50% 85%, ${hexToRgba(theme.gradientColor3, 0.45)} 0px, transparent 55%)`;
        break;
      case "aurora":
        style.backgroundImage = `radial-gradient(ellipse at 50% 0%, ${hexToRgba(theme.accentColor, 0.35)} 0%, transparent 60%), radial-gradient(ellipse at 90% 90%, ${hexToRgba(theme.gradientColor2, 0.35)} 0%, transparent 60%)`;
        break;
      default:
        break;
    }
  }

  return style;
}

function buildButtonStyle(
  theme: ThemeConfig,
  override?: LinkItem["styleOverride"]
): React.CSSProperties {
  const bg = override?.bgColor || theme.buttonBgColor;
  const fg = override?.textColor || theme.buttonTextColor;
  const borderCol = override?.borderColor || theme.buttonBorderColor;
  const radius =
    theme.buttonStyle === "minimal-line" ? 0 : Math.min(999, theme.buttonRadius);
  const strength = theme.buttonShadowStrength ?? 0;

  const base: React.CSSProperties = {
    color: fg,
    borderRadius: `${radius}px`,
    paddingTop: `${theme.buttonPaddingY}px`,
    paddingBottom: `${theme.buttonPaddingY}px`,
    fontWeight: theme.buttonFontWeight,
    ["--linkrr-glow-color" as string]: hexToRgba(theme.buttonShadowColor || theme.accentColor, 0.48),
  };

  switch (theme.buttonStyle) {
    case "outline":
      return {
        ...base,
        backgroundColor: "transparent",
        border: `${Math.max(1, theme.buttonBorderWidth)}px solid ${borderCol}`,
      };
    case "soft":
      return {
        ...base,
        backgroundColor: hexToRgba(bg, Math.min(theme.buttonOpacity, 0.18)),
        border: `${theme.buttonBorderWidth}px solid ${hexToRgba(borderCol, 0.25)}`,
      };
    case "glass":
      return {
        ...base,
        backgroundColor: hexToRgba(bg, Math.min(theme.buttonOpacity, 0.25)),
        border: `${Math.max(1, theme.buttonBorderWidth)}px solid ${hexToRgba(borderCol, 0.32)}`,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
      };
    case "hard-shadow": {
      const offset = 3 + strength * 2;
      return {
        ...base,
        backgroundColor: bg,
        border: `${Math.max(2, theme.buttonBorderWidth)}px solid ${borderCol}`,
        boxShadow: `${offset}px ${offset}px 0px ${theme.buttonShadowColor || "#111110"}`,
      };
    }
    case "soft-shadow": {
      const blur = 14 + strength * 10;
      return {
        ...base,
        backgroundColor: bg,
        border: `${theme.buttonBorderWidth}px solid ${borderCol}`,
        boxShadow: `0 ${6 + strength * 3}px ${blur}px -4px ${hexToRgba(
          theme.buttonShadowColor || "#000000",
          0.26
        )}`,
      };
    }
    case "gradient":
      return {
        ...base,
        backgroundImage: `linear-gradient(135deg, ${bg} 0%, ${theme.buttonGradientColor2 || bg} 100%)`,
        border: `${theme.buttonBorderWidth}px solid ${hexToRgba(borderCol, 0.35)}`,
        boxShadow:
          strength > 0
            ? `0 8px 24px -6px ${hexToRgba(theme.buttonShadowColor || bg, 0.45)}`
            : undefined,
      };
    case "minimal-line":
      return {
        ...base,
        backgroundColor: "transparent",
        borderTop: "none",
        borderLeft: "none",
        borderRight: "none",
        borderBottom: `${Math.max(1, theme.buttonBorderWidth)}px solid ${borderCol}`,
        borderRadius: 0,
        paddingLeft: 4,
        paddingRight: 4,
      };
    case "pill-split":
      return {
        ...base,
        backgroundColor: hexToRgba(bg, theme.buttonOpacity),
        border: `${theme.buttonBorderWidth}px solid ${borderCol}`,
        borderRadius: "999px",
      };
    case "fill":
    default:
      return {
        ...base,
        backgroundColor: hexToRgba(bg, theme.buttonOpacity),
        border:
          theme.buttonBorderWidth > 0
            ? `${theme.buttonBorderWidth}px solid ${borderCol}`
            : "none",
        boxShadow:
          strength > 0
            ? `0 4px 18px -4px ${hexToRgba(theme.buttonShadowColor || "#000000", 0.25)}`
            : undefined,
      };
  }
}

function CountdownBlock({
  link,
  theme,
  buttonStyle,
}: {
  link: LinkItem;
  theme: ThemeConfig;
  buttonStyle: React.CSSProperties;
}) {
  const targetStr = link.styleOverride?.countdownTarget;
  const [remaining, setRemaining] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const compute = () => {
      const target = targetStr ? Date.parse(targetStr) : Date.now() + 7 * 86400000;
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining({ d, h, m, s });
    };
    compute();
    const timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, [targetStr]);

  const inner = (
    <div
      className="w-full px-5 py-4 flex flex-col gap-3 text-center"
      style={buttonStyle}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] uppercase tracking-widest opacity-70 font-semibold">
          {link.styleOverride?.countdownLabel || "Countdown"}
        </span>
        <span className="text-base font-bold leading-snug">{link.title}</span>
        {link.subtitle && (
          <span className="text-xs opacity-75">{link.subtitle}</span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto w-full">
        {[
          { label: "DAYS", value: remaining?.d ?? 0 },
          { label: "HRS", value: remaining?.h ?? 0 },
          { label: "MIN", value: remaining?.m ?? 0 },
          { label: "SEC", value: remaining?.s ?? 0 },
        ].map((unit) => (
          <div
            key={unit.label}
            className="rounded-xl py-2 px-1"
            style={{
              backgroundColor: hexToRgba(theme.accentColor, 0.14),
            }}
          >
            <div className="text-xl font-extrabold tabular-nums leading-none">
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="text-[9px] font-bold tracking-wider opacity-65 mt-1">
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (link.url) {
    return (
      <a
        href={safeUrl(link.url)}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full"
      >
        {inner}
      </a>
    );
  }
  return inner;
}

function EmailCaptureBlock({
  link,
  username,
  theme,
  buttonStyle,
  isPreview,
}: {
  link: LinkItem;
  username: string;
  theme: ThemeConfig;
  buttonStyle: React.CSSProperties;
  isPreview?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview) {
      setStatus("done");
      setMsg(link.styleOverride?.successMessage || "Subscribed! (Preview mode)");
      return;
    }
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMsg(data.error || "Please enter a valid email.");
        return;
      }
      setStatus("done");
      setEmail("");
      setMsg(link.styleOverride?.successMessage || "Thanks for subscribing!");
    } catch {
      setStatus("error");
      setMsg("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="w-full px-5 py-4" style={buttonStyle}>
      <div className="text-center mb-3">
        <div className="font-bold text-[15px] leading-snug">{link.title}</div>
        {link.subtitle && (
          <div className="text-xs opacity-75 mt-1">{link.subtitle}</div>
        )}
      </div>
      {status === "done" ? (
        <div
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold"
          style={{
            backgroundColor: hexToRgba(theme.accentColor, 0.16),
          }}
        >
          <Check className="w-4 h-4" />
          {msg}
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm bg-black/5 border border-current/20 placeholder:opacity-50 focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: theme.accentColor,
              color:
                theme.accentColor.toLowerCase() === "#d4ff3f" ||
                theme.accentColor.toLowerCase() === "#ffe45e" ||
                theme.accentColor.toLowerCase() === "#ffe082" ||
                theme.accentColor.toLowerCase() === "#22d3ee" ||
                theme.accentColor.toLowerCase() === "#ffffff"
                  ? "#111110"
                  : "#FFFFFF",
            }}
          >
            {status === "loading"
              ? "Joining..."
              : link.styleOverride?.ctaText || "Subscribe"}
          </button>
        </form>
      )}
      {status === "error" && (
        <p className="text-[11px] text-red-500 mt-1.5 text-center">{msg}</p>
      )}
    </div>
  );
}

const PARTICLE_SEEDS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 7.3 + 5) % 94}%`,
  top: `${(i * 13.7 + 9) % 88}%`,
  size: 4 + (i % 4) * 3,
  delay: `${(i * 0.45) % 4}s`,
  duration: `${5 + (i % 4) * 1.6}s`,
}));

export function ProfileRenderer({
  profile,
  links,
  socialIcons,
  isPreview = false,
  compact = false,
}: {
  profile: Omit<Profile, "userId">;
  links: LinkItem[];
  socialIcons: SocialIconItem[];
  isPreview?: boolean;
  compact?: boolean;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const theme = profile.themeConfig;

  const headingFont = getFontCss(theme.headingFont);
  const bodyFont = getFontCss(theme.bodyFont);
  const bgStyle = useMemo(() => buildBackgroundStyle(theme), [theme]);
  const scopedCss = useMemo(
    () => sanitizeCustomCss(theme.customCss || ""),
    [theme.customCss]
  );

  // Track page view once on live public profile
  useEffect(() => {
    if (isPreview || compact) return;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: profile.username,
        eventType: "page_view",
        referrer: typeof document !== "undefined" ? document.referrer || "direct" : "direct",
      }),
    }).catch(() => {});
  }, [isPreview, compact, profile.username]);

  const trackClick = (linkId: string, eventType: "link_click" | "social_click") => {
    if (isPreview || compact) return;
    const payload = JSON.stringify({
      username: profile.username,
      eventType,
      linkId,
      referrer: typeof document !== "undefined" ? document.referrer || "direct" : "direct",
    });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", payload);
    } else {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  };

  const visibleLinks = useMemo(
    () =>
      isPreview
        ? links.filter((l) => l.isActive)
        : links.filter((l) => isLinkVisibleNow(l)),
    [links, isPreview]
  );

  const visibleSocials = useMemo(
    () => socialIcons.filter((s) => s.isActive && s.url.trim()),
    [socialIcons]
  );

  const entryClass =
    compact || theme.entryAnimation === "none"
      ? ""
      : theme.entryAnimation === "pop"
        ? "linkrr-entry-pop"
        : theme.entryAnimation === "slide"
          ? "linkrr-entry-slide"
          : "linkrr-entry-fade";

  const hoverClass =
    theme.buttonHoverEffect === "lift"
      ? "linkrr-hover-lift"
      : theme.buttonHoverEffect === "scale"
        ? "linkrr-hover-scale"
        : theme.buttonHoverEffect === "slide"
          ? "linkrr-hover-slide"
          : theme.buttonHoverEffect === "glow"
            ? "linkrr-hover-glow"
            : theme.buttonHoverEffect === "invert"
              ? "linkrr-hover-invert"
              : "";

  const avatarRadiusClass =
    theme.avatarShape === "circle"
      ? "rounded-full"
      : theme.avatarShape === "rounded"
        ? "rounded-[24px]"
        : theme.avatarShape === "square"
          ? "rounded-md"
          : theme.avatarShape === "arch"
            ? "linkrr-avatar-arch"
            : "linkrr-avatar-hexagon";

  const renderSocialBar = () => {
    if (visibleSocials.length === 0) return null;
    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-2.5",
          theme.textAlign === "left" ? "justify-start" : "justify-center"
        )}
      >
        {visibleSocials.map((s) => {
          const meta = SOCIAL_PLATFORMS.find((p) => p.id === s.platform);
          const sz = compact ? 30 : theme.socialSize;
          const style: React.CSSProperties = {
            width: `${sz}px`,
            height: `${sz}px`,
            color:
              theme.socialStyle === "brand"
                ? "#FFFFFF"
                : theme.socialColor || theme.textColor,
            backgroundColor:
              theme.socialStyle === "solid"
                ? theme.socialBgColor || theme.accentColor
                : theme.socialStyle === "soft"
                  ? hexToRgba(theme.socialBgColor || theme.accentColor, 0.16)
                  : theme.socialStyle === "brand"
                    ? meta?.brandColor || theme.accentColor
                    : "transparent",
            border:
              theme.socialStyle === "outline"
                ? `1.5px solid ${hexToRgba(theme.socialColor || theme.textColor, 0.45)}`
                : "none",
          };
          return (
            <a
              key={s.id}
              href={isPreview ? undefined : normalizeDomainHref(s.platform, s.url)}
              target={isPreview ? undefined : "_blank"}
              rel="noopener noreferrer"
              onClick={() => trackClick(s.id, "social_click")}
              title={meta?.label || s.platform}
              className="rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
              style={style}
            >
              <SocialGlyph
                platform={s.platform}
                className={compact ? "w-3.5 h-3.5" : "w-[18px] h-[18px]"}
              />
            </a>
          );
        })}
      </div>
    );
  };

  const renderLinks = () => (
    <div
      className="flex flex-col w-full"
      style={{ gap: `${compact ? 8 : theme.buttonGap}px` }}
    >
      {visibleLinks.map((link, idx) => {
        const animDelay =
          !compact && theme.entryAnimation === "stagger"
            ? { animationDelay: `${Math.min(idx * 55, 500)}ms` }
            : undefined;

        const blockAnimClass =
          link.styleOverride?.animation === "pulse"
            ? "linkrr-anim-pulse"
            : link.styleOverride?.animation === "bounce"
              ? "linkrr-anim-bounce"
              : link.styleOverride?.animation === "wiggle"
                ? "linkrr-anim-wiggle"
                : link.styleOverride?.animation === "glow"
                  ? "linkrr-anim-glow"
                  : "";

        const btnStyle = buildButtonStyle(theme, link.styleOverride);

        if (link.type === "header") {
          return (
            <h2
              key={link.id}
              className={cn(
                "text-xs font-bold uppercase tracking-[0.14em] pt-3 pb-0.5 opacity-80",
                theme.textAlign === "left" ? "text-left" : "text-center",
                entryClass
              )}
              style={{
                fontFamily: headingFont,
                color: link.styleOverride?.textColor || theme.mutedTextColor,
                ...animDelay,
              }}
            >
              {link.title}
            </h2>
          );
        }

        if (link.type === "divider") {
          const dStyle = link.styleOverride?.dividerStyle || "solid";
          if (dStyle === "space") {
            return <div key={link.id} className="h-4" />;
          }
          return (
            <div key={link.id} className="py-2 w-full">
              <div
                className="w-full"
                style={{
                  borderTop:
                    dStyle === "glow"
                      ? `2px solid ${theme.accentColor}`
                      : `1.5px ${dStyle} ${hexToRgba(theme.textColor, 0.22)}`,
                  boxShadow:
                    dStyle === "glow"
                      ? `0 0 12px ${hexToRgba(theme.accentColor, 0.65)}`
                      : undefined,
                }}
              />
            </div>
          );
        }

        if (link.type === "text") {
          return (
            <div
              key={link.id}
              className={cn(
                "px-4 py-3 text-sm leading-relaxed rounded-2xl",
                theme.textAlign === "left" ? "text-left" : "text-center",
                entryClass
              )}
              style={{
                backgroundColor: hexToRgba(theme.textColor, 0.05),
                color: theme.textColor,
                ...animDelay,
              }}
            >
              {link.title && (
                <div className="font-bold mb-0.5" style={{ fontFamily: headingFont }}>
                  {link.title}
                </div>
              )}
              {link.subtitle && <div className="opacity-80">{link.subtitle}</div>}
            </div>
          );
        }

        if (link.type === "countdown") {
          return (
            <div key={link.id} className={cn(entryClass, blockAnimClass)} style={animDelay}>
              <CountdownBlock link={link} theme={theme} buttonStyle={btnStyle} />
            </div>
          );
        }

        if (link.type === "email_capture") {
          return (
            <div key={link.id} className={cn(entryClass, blockAnimClass)} style={animDelay}>
              <EmailCaptureBlock
                link={link}
                username={profile.username}
                theme={theme}
                buttonStyle={btnStyle}
                isPreview={isPreview || compact}
              />
            </div>
          );
        }

        if (link.type === "embed") {
          const embed = getEmbedInfo(link.url);
          if (!embed) {
            return (
              <div
                key={link.id}
                className="px-4 py-3 text-xs text-center opacity-70"
                style={btnStyle}
              >
                {link.title || "Embed preview"} — paste a YouTube, Spotify, or Vimeo link
              </div>
            );
          }
          return (
            <div
              key={link.id}
              className={cn("overflow-hidden w-full", entryClass)}
              style={{
                borderRadius: `${Math.min(24, theme.buttonRadius)}px`,
                border: `1px solid ${hexToRgba(theme.buttonBorderColor, 0.35)}`,
                ...animDelay,
              }}
            >
              <iframe
                src={embed.embedUrl}
                title={link.title || "Embedded media"}
                className="w-full"
                style={{
                  height: embed.provider === "spotify" ? "152px" : "220px",
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          );
        }

        // Standard / Featured / Card / Compact link block
        const layout = link.styleOverride?.layout || "classic";
        const isFeatured = layout === "featured" && Boolean(link.thumbnailUrl);
        const isCard = layout === "card";
        const isCompact = layout === "compact";
        const hasShimmer = link.styleOverride?.animation === "shimmer";

        const badge = link.styleOverride?.badgeText ? (
          <span
            className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
            style={{
              backgroundColor: link.styleOverride.badgeColor || theme.accentColor,
              color: link.styleOverride.badgeTextColor || "#111110",
            }}
          >
            {link.styleOverride.badgeText}
          </span>
        ) : null;

        return (
          <a
            key={link.id}
            href={isPreview ? undefined : safeUrl(link.url)}
            target={isPreview || !link.openInNewTab ? undefined : "_blank"}
            rel="noopener noreferrer"
            onClick={() => trackClick(link.id, "link_click")}
            className={cn(
              "linkrr-link-btn relative overflow-hidden w-full block group",
              hoverClass,
              entryClass,
              blockAnimClass,
              hasShimmer && "linkrr-shimmer-overlay",
              isPreview && "cursor-pointer"
            )}
            style={{
              ...btnStyle,
              paddingTop: isFeatured
                ? 0
                : isCompact
                  ? `${Math.max(8, theme.buttonPaddingY - 5)}px`
                  : btnStyle.paddingTop,
              paddingBottom: isFeatured
                ? 0
                : isCompact
                  ? `${Math.max(8, theme.buttonPaddingY - 5)}px`
                  : btnStyle.paddingBottom,
              ...animDelay,
            }}
          >
            {isFeatured ? (
              <div className="flex flex-col">
                <div className="relative w-full aspect-[16/9] overflow-hidden bg-black/10">
                  <img
                    src={link.thumbnailUrl}
                    alt={link.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {link.isPinned && (
                    <span
                      className="absolute top-3 left-3 w-7 h-7 rounded-full flex items-center justify-center shadow"
                      style={{
                        backgroundColor: theme.accentColor,
                        color: "#111110",
                      }}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {badge && <div className="absolute top-3 right-3">{badge}</div>}
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 text-left">
                    <div className="text-[15px] leading-snug truncate">
                      {link.title}
                    </div>
                    {link.subtitle && (
                      <div className="text-xs opacity-70 truncate mt-0.5 font-normal">
                        {link.subtitle}
                      </div>
                    )}
                  </div>
                  <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            ) : isCard ? (
              <div className="px-4 flex items-center gap-3.5">
                {link.thumbnailUrl ? (
                  <img
                    src={link.thumbnailUrl}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: hexToRgba(theme.accentColor, 0.16),
                    }}
                  >
                    <LinkIcon name={link.icon} className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[15px] leading-snug">
                      {link.title}
                    </span>
                    {badge}
                  </div>
                  {link.subtitle && (
                    <div className="text-xs opacity-70 truncate mt-0.5 font-normal">
                      {link.subtitle}
                    </div>
                  )}
                </div>
                <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60" />
              </div>
            ) : (
              <div
                className={cn(
                  "px-4 flex items-center gap-3",
                  compact && "px-3 text-xs"
                )}
              >
                {/* Left slot */}
                {link.thumbnailUrl && !link.styleOverride?.hideIcon ? (
                  <img
                    src={link.thumbnailUrl}
                    alt=""
                    className={cn(
                      "rounded-lg object-cover shrink-0",
                      compact ? "w-6 h-6" : "w-9 h-9"
                    )}
                  />
                ) : link.icon && !link.styleOverride?.hideIcon ? (
                  <span
                    className={cn(
                      "flex items-center justify-center shrink-0 opacity-85",
                      theme.buttonStyle === "pill-split" &&
                        "w-8 h-8 rounded-full bg-black/10"
                    )}
                  >
                    <LinkIcon
                      name={link.icon}
                      className={compact ? "w-3.5 h-3.5" : "w-[18px] h-[18px]"}
                    />
                  </span>
                ) : link.isPinned ? (
                  <Pin className="w-3.5 h-3.5 shrink-0 opacity-75" />
                ) : (
                  <span className={compact ? "w-4 shrink-0" : "w-5 shrink-0"} />
                )}

                {/* Center / Left text */}
                <div
                  className={cn(
                    "flex-1 min-w-0",
                    theme.textAlign === "left" ? "text-left" : "text-center"
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center gap-2",
                      theme.textAlign === "left" ? "justify-start" : "justify-center"
                    )}
                  >
                    <span
                      className={cn(
                        "truncate leading-snug",
                        compact ? "text-[11px]" : "text-[15px]"
                      )}
                    >
                      {link.title}
                    </span>
                    {!compact && badge}
                  </div>
                  {!compact && !isCompact && link.subtitle && (
                    <div className="text-xs opacity-70 truncate mt-0.5 font-normal">
                      {link.subtitle}
                    </div>
                  )}
                </div>

                {/* Right icon */}
                <ArrowUpRight
                  className={cn(
                    "shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                    compact ? "w-3 h-3" : "w-4 h-4"
                  )}
                />
              </div>
            )}
          </a>
        );
      })}
    </div>
  );

  return (
    <div
      className={cn(
        "linkrr-page relative w-full overflow-x-hidden",
        compact ? "min-h-full" : isPreview ? "min-h-full" : "min-h-screen",
        theme.backgroundType === "animated-gradient" && "linkrr-animated-gradient"
      )}
      style={{
        ...bgStyle,
        color: theme.textColor,
        fontFamily: bodyFont,
      }}
    >
      {/* Background image layer */}
      {theme.backgroundType === "image" && theme.backgroundImageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
            style={{
              backgroundImage: `url("${theme.backgroundImageUrl}")`,
              filter:
                theme.backgroundImageBlur > 0
                  ? `blur(${theme.backgroundImageBlur}px)`
                  : undefined,
              transform: theme.backgroundImageBlur > 0 ? "scale(1.06)" : undefined,
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: theme.backgroundImageOverlay || "#000000",
              opacity: theme.backgroundImageOverlayOpacity ?? 0.35,
            }}
          />
        </>
      )}

      {/* Subtle noise overlay */}
      {theme.backgroundNoise && (
        <div className="linkrr-noise absolute inset-0 pointer-events-none" />
      )}

      {/* Ambient floating particles */}
      {!compact && theme.particles !== "none" && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {PARTICLE_SEEDS.map((p, i) => (
            <span
              key={i}
              className="absolute"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                borderRadius:
                  theme.particles === "stars" || theme.particles === "sparkles"
                    ? "2px"
                    : "999px",
                backgroundColor:
                  theme.particles === "snow"
                    ? "#FFFFFF"
                    : theme.particles === "bubbles"
                      ? "transparent"
                      : theme.accentColor,
                border:
                  theme.particles === "bubbles"
                    ? `1.5px solid ${hexToRgba(theme.textColor, 0.35)}`
                    : "none",
                transform:
                  theme.particles === "stars" || theme.particles === "sparkles"
                    ? "rotate(45deg)"
                    : undefined,
                animation: `linkrr-float ${p.duration} ease-in-out ${p.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* User custom CSS (sanitized & scoped) */}
      {scopedCss && <style dangerouslySetInnerHTML={{ __html: scopedCss }} />}

      {/* Top Share button */}
      {!compact && profile.showShareButton && (
        <div className="sticky top-0 z-20 flex justify-end px-4 pt-4 pointer-events-none">
          <button
            onClick={() => setShareOpen(true)}
            className="pointer-events-auto w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-105 cursor-pointer border"
            style={{
              backgroundColor: hexToRgba(theme.frameBgColor || "#FFFFFF", 0.22),
              borderColor: hexToRgba(theme.textColor, 0.2),
              color: theme.textColor,
            }}
            aria-label="Share profile"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Content Container */}
      <div
        className={cn(
          "relative z-10 mx-auto w-full px-5",
          compact ? "px-3.5 pb-5" : "pb-16"
        )}
        style={{
          maxWidth: compact ? "100%" : `${theme.containerMaxWidth}px`,
          paddingTop: compact
            ? "18px"
            : `${Math.max(12, theme.pagePaddingTop - (profile.showShareButton ? 28 : 0))}px`,
        }}
      >
        <div
          className={cn(
            "w-full overflow-hidden",
            theme.frameStyle === "card" && (compact ? "p-3.5" : "p-6 sm:p-8")
          )}
          style={
            theme.frameStyle === "card"
              ? {
                  backgroundColor: theme.frameBgColor,
                  border: `${theme.frameBorderWidth}px solid ${theme.frameBorderColor}`,
                  borderRadius: `${compact ? 18 : theme.frameRadius}px`,
                  backdropFilter:
                    theme.frameBackdropBlur > 0
                      ? `blur(${theme.frameBackdropBlur}px)`
                      : undefined,
                  boxShadow: "0 20px 55px -20px rgba(0, 0, 0, 0.18)",
                }
              : undefined
          }
        >
          {/* Optional Cover Banner */}
          {!compact && profile.bannerUrl && (
            <div
              className={cn(
                "relative w-full overflow-hidden -mb-12",
                theme.frameStyle === "card"
                  ? "-mx-6 sm:-mx-8 -mt-6 sm:-mt-8 w-[calc(100%+3rem)] sm:w-[calc(100%+4rem)]"
                  : "rounded-3xl"
              )}
              style={{ height: `${theme.bannerHeight}px` }}
            >
              <img
                src={profile.bannerUrl}
                alt=""
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: "#000000",
                  opacity: theme.bannerOverlayOpacity ?? 0.2,
                }}
              />
            </div>
          )}

          {/* Profile Header */}
          <div
            className={cn(
              "relative z-10 flex flex-col gap-3",
              theme.textAlign === "left" ? "items-start text-left" : "items-center text-center",
              compact ? "mb-4 gap-2" : "mb-7",
              entryClass
            )}
          >
            {profile.avatarUrl && (
              <div
                className={cn(
                  "overflow-hidden shrink-0 bg-black/5",
                  avatarRadiusClass,
                  theme.avatarShadow && "shadow-xl"
                )}
                style={{
                  width: `${compact ? 54 : theme.avatarSize}px`,
                  height: `${compact ? 54 : theme.avatarSize}px`,
                  border:
                    theme.avatarShape === "hexagon" || theme.avatarBorderWidth === 0
                      ? "none"
                      : `${theme.avatarBorderWidth}px solid ${theme.avatarBorderColor}`,
                }}
              >
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName || profile.username}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-1 max-w-full">
              <div
                className={cn(
                  "flex items-center gap-1.5 flex-wrap",
                  theme.textAlign === "left" ? "justify-start" : "justify-center"
                )}
              >
                <h1
                  className="font-extrabold leading-tight"
                  style={{
                    fontFamily: headingFont,
                    fontSize: compact ? "16px" : `${theme.titleSize}px`,
                    letterSpacing: `${theme.letterSpacing}em`,
                    textTransform: theme.uppercaseTitles ? "uppercase" : "none",
                  }}
                >
                  {profile.displayName || `@${profile.username}`}
                </h1>
                {profile.verified && (
                  <BadgeCheck
                    className={compact ? "w-4 h-4 shrink-0" : "w-5 h-5 shrink-0"}
                    style={{ color: theme.accentColor }}
                  />
                )}
              </div>

              <div
                className={cn(
                  "flex items-center gap-2 text-xs font-medium opacity-70",
                  theme.textAlign === "left" ? "justify-start" : "justify-center"
                )}
                style={{ color: theme.mutedTextColor }}
              >
                <span>linkrr.com/{profile.username}</span>
                {!compact && profile.location && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {profile.location}
                    </span>
                  </>
                )}
              </div>

              {profile.bio && (
                <p
                  className={cn(
                    "leading-relaxed max-w-[44ch] pt-1",
                    theme.textAlign === "left" ? "text-left" : "text-center mx-auto",
                    compact && "line-clamp-2 text-[11px]"
                  )}
                  style={{
                    fontSize: compact ? "11px" : `${theme.bioSize}px`,
                    color: theme.mutedTextColor,
                  }}
                >
                  {profile.bio}
                </p>
              )}
            </div>

            {profile.socialPosition === "top" && (
              <div className="pt-1.5">{renderSocialBar()}</div>
            )}
          </div>

          {/* Links Stack */}
          {renderLinks()}

          {/* Bottom Social Icons */}
          {profile.socialPosition === "bottom" && visibleSocials.length > 0 && (
            <div className="mt-7">{renderSocialBar()}</div>
          )}

          {/* Linkrr Footer Badge */}
          {!compact && !profile.hideBranding && (
            <div className="mt-10 flex justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md transition-transform hover:scale-105 border"
                style={{
                  backgroundColor: hexToRgba(theme.frameBgColor || "#FFFFFF", 0.16),
                  borderColor: hexToRgba(theme.textColor, 0.16),
                  color: theme.textColor,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: theme.accentColor }}
                />
                Made with linkrr
              </Link>
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          username={profile.username}
          displayName={profile.displayName}
          accentColor={theme.accentColor}
        />
      )}
    </div>
  );
}
