import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "dashboard",
  "studio",
  "login",
  "signin",
  "signup",
  "register",
  "logout",
  "templates",
  "template",
  "settings",
  "analytics",
  "audience",
  "pricing",
  "about",
  "help",
  "support",
  "explore",
  "discover",
  "examples",
  "features",
  "uploads",
  "static",
  "assets",
  "public",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "linkrr",
  "terms",
  "privacy",
  "auth",
  "account",
  "share",
  "qr",
  "r",
  "go",
  "u",
  "p",
  "health",
  "status",
  "blog",
  "docs",
  "contact",
  "legal",
  "press",
  "careers",
  "home",
  "app",
  "me",
  "new",
  "edit",
  "_next",
  "404",
  "500",
]);

export function normalizeUsername(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_.-]/g, "");
}

export function validateUsername(raw: string): {
  valid: boolean;
  username: string;
  error?: string;
} {
  const username = raw.trim().toLowerCase().replace(/^@+/, "");
  if (!username) {
    return { valid: false, username, error: "Username is required." };
  }
  if (username.length < 3) {
    return { valid: false, username, error: "Must be at least 3 characters." };
  }
  if (username.length > 30) {
    return { valid: false, username, error: "Must be 30 characters or fewer." };
  }
  if (!/^[a-z0-9][a-z0-9_.-]*[a-z0-9]$/.test(username)) {
    return {
      valid: false,
      username,
      error: "Use letters, numbers, underscores, dots, or hyphens (start & end with letter/number).",
    };
  }
  if (/[._-]{2,}/.test(username)) {
    return {
      valid: false,
      username,
      error: "Avoid consecutive dots, underscores, or hyphens.",
    };
  }
  if (RESERVED_USERNAMES.has(username)) {
    return { valid: false, username, error: "This URL is reserved by linkrr." };
  }
  return { valid: true, username };
}

export function safeUrl(url: string): string {
  if (!url) return "#";
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return trimmed;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return "#";
}

export function formatDisplayUrl(username: string): string {
  return `linkrr.com/${username}`;
}

export function getEmbedInfo(
  rawUrl: string
): { provider: "youtube" | "spotify" | "vimeo" | "soundcloud"; embedUrl: string } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();

  // YouTube
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      provider: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }

  // Spotify
  const spMatch = trimmed.match(
    /open\.spotify\.com\/(track|album|playlist|episode|show|artist)\/([a-zA-Z0-9]+)/
  );
  if (spMatch) {
    return {
      provider: "spotify",
      embedUrl: `https://open.spotify.com/embed/${spMatch[1]}/${spMatch[2]}?utm_source=generator`,
    };
  }

  // Vimeo
  const vmMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vmMatch) {
    return {
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vmMatch[1]}`,
    };
  }

  // SoundCloud
  if (/soundcloud\.com\/.+/i.test(trimmed)) {
    return {
      provider: "soundcloud",
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(trimmed)}&color=%23111110&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
    };
  }

  return null;
}

export function detectDeviceType(userAgent: string): "mobile" | "tablet" | "desktop" {
  const ua = (userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) return "mobile";
  return "desktop";
}

export function formatCompactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function formatReferrer(ref: string): string {
  if (!ref || ref === "direct") return "Direct";
  try {
    const parsed = new URL(ref);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return ref.slice(0, 40);
  }
}

export function sanitizeCustomCss(css: string): string {
  if (!css) return "";
  // Strip dangerous patterns (@import, javascript:, expression(), </style>)
  return css
    .replace(/<\/?style[^>]*>/gi, "")
    .replace(/@import[^;]*;?/gi, "")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/behavior\s*:/gi, "")
    .slice(0, 8000);
}

export function csvEscape(value: string): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function hexToRgba(hex: string, alpha: number): string {
  const cleaned = (hex || "#000000").replace("#", "").trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(0,0,0,${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function normalizeDomainHref(platform: string, value: string): string {
  const v = value.trim();
  if (!v) return "#";
  if (platform === "email") {
    return v.startsWith("mailto:") ? v : `mailto:${v}`;
  }
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, "");
  const bases: Record<string, string> = {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/@",
    youtube: "https://youtube.com/@",
    x: "https://x.com/",
    github: "https://github.com/",
    linkedin: "https://linkedin.com/in/",
    twitch: "https://twitch.tv/",
    pinterest: "https://pinterest.com/",
    snapchat: "https://snapchat.com/add/",
    threads: "https://threads.net/@",
    dribbble: "https://dribbble.com/",
    behance: "https://behance.net/",
    patreon: "https://patreon.com/",
    substack: "https://",
    telegram: "https://t.me/",
    whatsapp: "https://wa.me/",
  };
  if (bases[platform]) {
    if (platform === "substack" && !v.includes(".")) {
      return `https://${handle}.substack.com`;
    }
    return `${bases[platform]}${handle}`;
  }
  return safeUrl(v);
}

export function isLinkVisibleNow(link: {
  isActive: boolean;
  scheduledStart: string | null;
  scheduledEnd: string | null;
}): boolean {
  if (!link.isActive) return false;
  const now = Date.now();
  if (link.scheduledStart) {
    const start = Date.parse(link.scheduledStart);
    if (!Number.isNaN(start) && now < start) return false;
  }
  if (link.scheduledEnd) {
    const end = Date.parse(link.scheduledEnd);
    if (!Number.isNaN(end) && now > end) return false;
  }
  return true;
}
