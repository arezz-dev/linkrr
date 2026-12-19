import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { BASE_THEME, TEMPLATES, getTemplateById } from "./templates";
import type {
  AnalyticsSummary,
  LinkItem,
  LinkStyleOverride,
  Profile,
  PublicProfileData,
  SocialIconItem,
  SocialPlatform,
  SubscriberItem,
  ThemeConfig,
} from "./types";

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, "linkrr.db");

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function makeAvatarSvg(initials: string, bg1: string, bg2: string, fg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#g)"/>
    <circle cx="195" cy="52" r="58" fill="${fg}" fill-opacity="0.1"/>
    <circle cx="46" cy="198" r="64" fill="${fg}" fill-opacity="0.08"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="88" letter-spacing="-3">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeThumbSvg(emoji: string, bg1: string, bg2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="320" fill="url(#g)"/>
    <circle cx="510" cy="60" r="120" fill="white" fill-opacity="0.12"/>
    <circle cx="80" cy="270" r="110" fill="black" fill-opacity="0.12"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="112">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeBannerSvg(bg1: string, bg2: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="900" height="320" fill="url(#g)"/>
    <circle cx="720" cy="80" r="180" fill="${accent}" fill-opacity="0.28"/>
    <circle cx="160" cy="260" r="220" fill="${accent}" fill-opacity="0.16"/>
    <path d="M0 240 Q225 180 450 230 T900 190 L900 320 L0 320 Z" fill="black" fill-opacity="0.12"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      theme_config_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      display_name TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      avatar_url TEXT NOT NULL DEFAULT '',
      banner_url TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      verified INTEGER NOT NULL DEFAULT 0,
      theme_id TEXT NOT NULL DEFAULT 'chalk-minimal',
      theme_config_json TEXT NOT NULL,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      hide_branding INTEGER NOT NULL DEFAULT 0,
      show_share_button INTEGER NOT NULL DEFAULT 1,
      social_position TEXT NOT NULL DEFAULT 'top',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS links (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'link',
      title TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL DEFAULT '',
      subtitle TEXT NOT NULL DEFAULT '',
      thumbnail_url TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT '',
      style_override_json TEXT NOT NULL DEFAULT '{}',
      is_active INTEGER NOT NULL DEFAULT 1,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      is_nsfw INTEGER NOT NULL DEFAULT 0,
      open_in_new_tab INTEGER NOT NULL DEFAULT 1,
      scheduled_start TEXT,
      scheduled_end TEXT,
      position INTEGER NOT NULL DEFAULT 0,
      click_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS social_icons (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      link_id TEXT,
      event_type TEXT NOT NULL,
      referrer TEXT NOT NULL DEFAULT 'direct',
      device_type TEXT NOT NULL DEFAULT 'desktop',
      user_agent_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS email_subscribers (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE,
      name TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(profile_id, email),
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
    CREATE INDEX IF NOT EXISTS idx_links_profile_pos ON links(profile_id, position);
    CREATE INDEX IF NOT EXISTS idx_social_profile_pos ON social_icons(profile_id, position);
    CREATE INDEX IF NOT EXISTS idx_analytics_profile_date ON analytics_events(profile_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
  `);
}

function syncTemplates(db: DatabaseSync) {
  const stmt = db.prepare(`
    INSERT INTO templates (id, name, category, description, tags_json, is_featured, theme_config_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      description = excluded.description,
      tags_json = excluded.tags_json,
      is_featured = excluded.is_featured,
      theme_config_json = excluded.theme_config_json,
      sort_order = excluded.sort_order
  `);

  TEMPLATES.forEach((tpl, idx) => {
    stmt.run(
      tpl.id,
      tpl.name,
      tpl.category,
      tpl.description,
      JSON.stringify(tpl.tags),
      tpl.isFeatured ? 1 : 0,
      JSON.stringify(tpl.themeConfig),
      idx
    );
  });
}

function seedDemoProfiles(db: DatabaseSync) {
  const existingCount = db
    .prepare("SELECT COUNT(*) as count FROM profiles")
    .get() as { count: number };
  if (existingCount.count > 0) return;

  const now = new Date();
  const iso = now.toISOString();

  const demos: Array<{
    email: string;
    password: string;
    username: string;
    displayName: string;
    bio: string;
    location: string;
    verified: boolean;
    themeId: string;
    avatarUrl: string;
    bannerUrl: string;
    socialPosition: "top" | "bottom";
    socials: Array<{ platform: SocialPlatform; url: string }>;
    links: Array<{
      type: string;
      title: string;
      url: string;
      subtitle?: string;
      icon?: string;
      thumb?: string;
      style?: LinkStyleOverride;
      pinned?: boolean;
      clicks: number;
    }>;
  }> = [
    {
      email: "aria@linkrr.com",
      password: "demo1234",
      username: "aria",
      displayName: "Aria Chen",
      bio: "Creative director, indie filmmaker & visual storyteller. Sharing presets, weekly notes, and behind-the-scenes edits.",
      location: "Tokyo · Los Angeles",
      verified: true,
      themeId: "obsidian-neon",
      avatarUrl: makeAvatarSvg("AC", "#D4FF3F", "#10B981", "#0B0C0E"),
      bannerUrl: makeBannerSvg("#101412", "#1C2918", "#D4FF3F"),
      socialPosition: "top",
      socials: [
        { platform: "instagram", url: "https://instagram.com" },
        { platform: "youtube", url: "https://youtube.com" },
        { platform: "tiktok", url: "https://tiktok.com" },
        { platform: "x", url: "https://x.com" },
        { platform: "email", url: "mailto:aria@linkrr.com" },
      ],
      links: [
        {
          type: "link",
          title: "New Film: Midnight in Shibuya (4K)",
          url: "https://youtube.com",
          subtitle: "Shot on Sony FX3 · Color graded with Neon Pack v3",
          thumb: makeThumbSvg("🎬", "#1F2937", "#0F172A"),
          style: {
            layout: "featured",
            badgeText: "NEW",
            badgeColor: "#D4FF3F",
            badgeTextColor: "#0B0C0E",
            animation: "shimmer",
          },
          pinned: true,
          clicks: 428,
        },
        {
          type: "link",
          title: "Grab My LUT & Preset Pack",
          url: "https://example.com/presets",
          subtitle: "14 cinematic grades for Lightroom & DaVinci",
          icon: "sparkles",
          style: {
            badgeText: "HOT",
            badgeColor: "#FF5E5B",
            badgeTextColor: "#FFFFFF",
          },
          clicks: 312,
        },
        {
          type: "header",
          title: "Resources & Work",
          url: "",
          clicks: 0,
        },
        {
          type: "link",
          title: "Portfolio & Commercial Reel",
          url: "https://example.com/reel",
          subtitle: "Selected brand campaigns 2024–2026",
          icon: "briefcase",
          clicks: 184,
        },
        {
          type: "link",
          title: "My Camera & Desk Gear Guide",
          url: "https://example.com/gear",
          subtitle: "Everything inside my everyday carry bag",
          icon: "camera",
          clicks: 149,
        },
        {
          type: "email_capture",
          title: "Sunday Frame — Weekly Dispatch",
          url: "",
          subtitle: "One editing tip, one film reference, zero spam.",
          style: {
            ctaText: "Join 12K+ readers",
            successMessage: "Welcome aboard! Check your inbox Sunday.",
          },
          clicks: 0,
        },
        {
          type: "link",
          title: "Book a 1:1 Creative Review",
          url: "https://example.com/book",
          subtitle: "Limited spots open for next month",
          icon: "calendar",
          clicks: 97,
        },
      ],
    },
    {
      email: "kairo@linkrr.com",
      password: "demo1234",
      username: "kairo",
      displayName: "Kairo Sound",
      bio: "Bedroom producer & synth nerd. Late-night lo-fi beats, sample packs & live modular sets.",
      location: "Berlin",
      verified: true,
      themeId: "sunset-vapor",
      avatarUrl: makeAvatarSvg("KS", "#FFE082", "#FF5E7E", "#3B0764"),
      bannerUrl: makeBannerSvg("#FF7E5F", "#4A1D96", "#FFE082"),
      socialPosition: "top",
      socials: [
        { platform: "spotify", url: "https://open.spotify.com" },
        { platform: "youtube", url: "https://youtube.com" },
        { platform: "instagram", url: "https://instagram.com" },
        { platform: "discord", url: "https://discord.com" },
      ],
      links: [
        {
          type: "link",
          title: "Stream \"Velvet Echoes\" EP",
          url: "https://open.spotify.com",
          subtitle: "Out now on Spotify, Apple Music & Bandcamp",
          icon: "music",
          style: { badgeText: "OUT NOW", badgeColor: "#FFE082", badgeTextColor: "#1E1B4B" },
          clicks: 512,
        },
        {
          type: "countdown",
          title: "Next Live Vinyl Set",
          url: "https://example.com/tour",
          subtitle: "Streaming free from Berlin Kreuzberg",
          style: {
            countdownLabel: "Doors open in",
            countdownTarget: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
          },
          clicks: 0,
        },
        {
          type: "link",
          title: "Free Analog Drum Kit (240+ WAVs)",
          url: "https://example.com/drums",
          icon: "download",
          clicks: 289,
        },
        {
          type: "link",
          title: "Join the Producer Discord",
          url: "https://discord.com",
          subtitle: "Weekly beat battles & feedback",
          icon: "headphones",
          clicks: 164,
        },
      ],
    },
    {
      email: "studioflux@linkrr.com",
      password: "demo1234",
      username: "studioflux",
      displayName: "Studio Flux",
      bio: "Independent brand & product design studio crafting loud, joyful interfaces for startups.",
      location: "London · Remote",
      verified: true,
      themeId: "neo-brutalist-pop",
      avatarUrl: makeAvatarSvg("SF", "#FF5E5B", "#FF9F1C", "#111110"),
      bannerUrl: makeBannerSvg("#FFE45E", "#FF9F1C", "#FF5E5B"),
      socialPosition: "bottom",
      socials: [
        { platform: "dribbble", url: "https://dribbble.com" },
        { platform: "behance", url: "https://behance.net" },
        { platform: "x", url: "https://x.com" },
        { platform: "linkedin", url: "https://linkedin.com" },
      ],
      links: [
        {
          type: "link",
          title: "Start a Project With Us →",
          url: "https://example.com/inquire",
          subtitle: "Q1 sprint slots now open",
          icon: "rocket",
          style: {
            bgColor: "#FF5E5B",
            textColor: "#FFFFFF",
            borderColor: "#111110",
            animation: "pulse",
          },
          clicks: 241,
        },
        {
          type: "link",
          title: "2026 Case Study Deck",
          url: "https://example.com/deck",
          icon: "layers",
          clicks: 193,
        },
        {
          type: "link",
          title: "Free Figma UI Starter Kit",
          url: "https://example.com/figma",
          subtitle: "120+ brutalist & editorial components",
          icon: "palette",
          clicks: 387,
        },
      ],
    },
    {
      email: "solstice@linkrr.com",
      password: "demo1234",
      username: "solstice",
      displayName: "Solstice Botanicals",
      bio: "Small-batch ceramics, seasonal florals & calm living workshops in the Pacific Northwest.",
      location: "Portland, OR",
      verified: false,
      themeId: "botanical-sage",
      avatarUrl: makeAvatarSvg("SB", "#3D5A3E", "#7C9A72", "#F4F8F1"),
      bannerUrl: makeBannerSvg("#CAD8BE", "#8AA67E", "#3D5A3E"),
      socialPosition: "top",
      socials: [
        { platform: "instagram", url: "https://instagram.com" },
        { platform: "pinterest", url: "https://pinterest.com" },
        { platform: "email", url: "mailto:hello@solstice.example" },
      ],
      links: [
        {
          type: "link",
          title: "Shop Autumn Ceramic Drop",
          url: "https://example.com/shop",
          subtitle: "Hand-thrown stoneware vessels",
          icon: "shopping-bag",
          clicks: 274,
        },
        {
          type: "link",
          title: "Book a Wreath Workshop",
          url: "https://example.com/workshop",
          icon: "leaf",
          clicks: 131,
        },
        {
          type: "link",
          title: "Our Stockists & Cafe Map",
          url: "https://example.com/stockists",
          icon: "map-pin",
          clicks: 88,
        },
      ],
    },
    {
      email: "pixeldev@linkrr.com",
      password: "demo1234",
      username: "pixeldev",
      displayName: "pixel.dev",
      bio: "Full-stack engineer building open-source dev tools, shaders & tiny fast web apps.",
      location: "San Francisco",
      verified: true,
      themeId: "cyber-terminal",
      avatarUrl: makeAvatarSvg("/>", "#064E3B", "#10B981", "#ECFDF5"),
      bannerUrl: makeBannerSvg("#041F16", "#064E3B", "#10B981"),
      socialPosition: "top",
      socials: [
        { platform: "github", url: "https://github.com" },
        { platform: "x", url: "https://x.com" },
        { platform: "youtube", url: "https://youtube.com" },
        { platform: "website", url: "https://example.com" },
      ],
      links: [
        {
          type: "link",
          title: "Open Source Projects (18k ★)",
          url: "https://github.com",
          icon: "code",
          clicks: 356,
        },
        {
          type: "link",
          title: "Engineering Notes & Essays",
          url: "https://example.com/blog",
          icon: "terminal",
          clicks: 204,
        },
        {
          type: "link",
          title: "Sponsor My Work",
          url: "https://github.com/sponsors",
          icon: "heart",
          clicks: 79,
        },
      ],
    },
  ];

  const insertUser = db.prepare(
    "INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  );
  const insertProfile = db.prepare(`
    INSERT INTO profiles (
      id, user_id, username, display_name, bio, avatar_url, banner_url, location,
      verified, theme_id, theme_config_json, seo_title, seo_description,
      hide_branding, show_share_button, social_position, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?)
  `);
  const insertSocial = db.prepare(`
    INSERT INTO social_icons (id, profile_id, platform, url, position, is_active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  const insertLink = db.prepare(`
    INSERT INTO links (
      id, profile_id, type, title, url, subtitle, thumbnail_url, icon,
      style_override_json, is_active, is_pinned, is_nsfw, open_in_new_tab,
      position, click_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, 1, ?, ?, ?, ?)
  `);
  const insertEvent = db.prepare(`
    INSERT INTO analytics_events (
      id, profile_id, link_id, event_type, referrer, device_type, user_agent_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertSubscriber = db.prepare(`
    INSERT INTO email_subscribers (id, profile_id, email, name, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const referrers = [
    "https://instagram.com",
    "https://tiktok.com",
    "https://x.com",
    "https://youtube.com",
    "direct",
    "direct",
    "https://google.com",
  ];
  const devices = ["mobile", "mobile", "mobile", "desktop", "desktop", "tablet"];

  demos.forEach((demo) => {
    const userId = crypto.randomUUID();
    const profileId = crypto.randomUUID();
    const template = getTemplateById(demo.themeId);

    insertUser.run(userId, demo.email, hashPasswordSync(demo.password), iso, iso);
    insertProfile.run(
      profileId,
      userId,
      demo.username,
      demo.displayName,
      demo.bio,
      demo.avatarUrl,
      demo.bannerUrl,
      demo.location,
      demo.verified ? 1 : 0,
      template.id,
      JSON.stringify(template.themeConfig),
      `${demo.displayName} (@${demo.username}) | linkrr`,
      demo.bio,
      demo.socialPosition,
      iso,
      iso
    );

    demo.socials.forEach((s, i) => {
      insertSocial.run(crypto.randomUUID(), profileId, s.platform, s.url, i);
    });

    const linkIds: string[] = [];
    demo.links.forEach((l, i) => {
      const linkId = crypto.randomUUID();
      if (l.type === "link") linkIds.push(linkId);
      insertLink.run(
        linkId,
        profileId,
        l.type,
        l.title,
        l.url,
        l.subtitle ?? "",
        l.thumb ?? "",
        l.icon ?? "",
        JSON.stringify(l.style ?? {}),
        l.pinned ? 1 : 0,
        i,
        l.clicks,
        iso,
        iso
      );
    });

    // Seed 30 days of realistic analytics specifically richer for aria (main demo account)
    if (demo.username === "aria") {
      for (let day = 29; day >= 0; day--) {
        const baseViews = 42 + Math.floor(Math.sin(day * 0.45) * 18) + (29 - day) * 2;
        for (let v = 0; v < baseViews; v++) {
          const d = new Date(Date.now() - day * 86400000 - Math.floor(Math.random() * 80000000));
          const ref = referrers[(day + v) % referrers.length];
          const dev = devices[(day + v * 3) % devices.length];
          insertEvent.run(
            crypto.randomUUID(),
            profileId,
            null,
            "page_view",
            ref,
            dev,
            `seed-${day}-${v}`,
            d.toISOString()
          );
          if (v % 2 === 0 && linkIds.length > 0) {
            const picked = linkIds[(day + v) % linkIds.length];
            insertEvent.run(
              crypto.randomUUID(),
              profileId,
              picked,
              "link_click",
              ref,
              dev,
              `seed-${day}-${v}`,
              d.toISOString()
            );
          }
        }
      }

      const sampleSubs = [
        { email: "maya.lin@example.com", name: "Maya Lin", daysAgo: 2 },
        { email: "marcus.r@example.com", name: "Marcus Reed", daysAgo: 5 },
        { email: "sofia.v@example.com", name: "Sofia Vega", daysAgo: 9 },
        { email: "devon.k@example.com", name: "Devon Kim", daysAgo: 14 },
        { email: "elena.m@example.com", name: "Elena Moore", daysAgo: 21 },
      ];
      sampleSubs.forEach((s) => {
        insertSubscriber.run(
          crypto.randomUUID(),
          profileId,
          s.email,
          s.name,
          new Date(Date.now() - s.daysAgo * 86400000).toISOString()
        );
      });
    }
  });
}

const globalForDb = globalThis as unknown as {
  __linkrrDb?: DatabaseSync;
};

export function getDb(): DatabaseSync {
  if (!globalForDb.__linkrrDb) {
    ensureDirs();
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    syncTemplates(db);
    seedDemoProfiles(db);
    globalForDb.__linkrrDb = db;
  }
  return globalForDb.__linkrrDb;
}

// --- Row mappers ---

export function parseThemeConfig(json: string | null | undefined): ThemeConfig {
  try {
    const parsed = json ? JSON.parse(json) : {};
    return { ...BASE_THEME, ...parsed };
  } catch {
    return { ...BASE_THEME };
  }
}

export function mapProfileRow(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    username: String(row.username),
    displayName: String(row.display_name ?? ""),
    bio: String(row.bio ?? ""),
    avatarUrl: String(row.avatar_url ?? ""),
    bannerUrl: String(row.banner_url ?? ""),
    location: String(row.location ?? ""),
    verified: Boolean(row.verified),
    themeId: String(row.theme_id ?? "chalk-minimal"),
    themeConfig: parseThemeConfig(String(row.theme_config_json ?? "{}")),
    seoTitle: String(row.seo_title ?? ""),
    seoDescription: String(row.seo_description ?? ""),
    hideBranding: Boolean(row.hide_branding),
    showShareButton: Boolean(row.show_share_button),
    socialPosition: row.social_position === "bottom" ? "bottom" : "top",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapLinkRow(row: Record<string, unknown>): LinkItem {
  let styleOverride: LinkStyleOverride = {};
  try {
    styleOverride = JSON.parse(String(row.style_override_json ?? "{}"));
  } catch {
    styleOverride = {};
  }
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    type: (String(row.type ?? "link") as LinkItem["type"]),
    title: String(row.title ?? ""),
    url: String(row.url ?? ""),
    subtitle: String(row.subtitle ?? ""),
    thumbnailUrl: String(row.thumbnail_url ?? ""),
    icon: String(row.icon ?? ""),
    styleOverride,
    isActive: Boolean(row.is_active),
    isPinned: Boolean(row.is_pinned),
    isNsfw: Boolean(row.is_nsfw),
    openInNewTab: Boolean(row.open_in_new_tab),
    scheduledStart: row.scheduled_start ? String(row.scheduled_start) : null,
    scheduledEnd: row.scheduled_end ? String(row.scheduled_end) : null,
    position: Number(row.position ?? 0),
    clickCount: Number(row.click_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapSocialRow(row: Record<string, unknown>): SocialIconItem {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    platform: String(row.platform) as SocialPlatform,
    url: String(row.url ?? ""),
    position: Number(row.position ?? 0),
    isActive: Boolean(row.is_active),
  };
}

export function getPublicProfileByUsername(username: string): PublicProfileData | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM profiles WHERE username = ? COLLATE NOCASE")
    .get(username.trim().toLowerCase());
  if (!row) return null;

  const profile = mapProfileRow(row);
  const { userId: _omit, ...publicProfile } = profile;

  const linkRows = db
    .prepare("SELECT * FROM links WHERE profile_id = ? ORDER BY is_pinned DESC, position ASC, created_at ASC")
    .all(profile.id);
  const socialRows = db
    .prepare("SELECT * FROM social_icons WHERE profile_id = ? ORDER BY position ASC")
    .all(profile.id);

  return {
    profile: publicProfile,
    links: linkRows.map(mapLinkRow),
    socialIcons: socialRows.map(mapSocialRow),
  };
}

export function getFeaturedProfiles(): Array<{
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  themeId: string;
  themeConfig: ThemeConfig;
  verified: boolean;
  linkCount: number;
}> {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT p.*, (SELECT COUNT(*) FROM links l WHERE l.profile_id = p.id AND l.is_active = 1 AND l.type = 'link') as link_count
      FROM profiles p
      ORDER BY p.verified DESC, p.created_at ASC
      LIMIT 6
    `)
    .all();

  return rows.map((r) => ({
    username: String(r.username),
    displayName: String(r.display_name),
    bio: String(r.bio),
    avatarUrl: String(r.avatar_url),
    themeId: String(r.theme_id),
    themeConfig: parseThemeConfig(String(r.theme_config_json)),
    verified: Boolean(r.verified),
    linkCount: Number(r.link_count ?? 0),
  }));
}

export function getProfileByUserId(userId: string): Profile | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(userId);
  return row ? mapProfileRow(row) : null;
}

export function getProfileFullForOwner(userId: string): {
  profile: Profile;
  links: LinkItem[];
  socialIcons: SocialIconItem[];
} | null {
  const db = getDb();
  const profile = getProfileByUserId(userId);
  if (!profile) return null;

  const linkRows = db
    .prepare("SELECT * FROM links WHERE profile_id = ? ORDER BY is_pinned DESC, position ASC, created_at ASC")
    .all(profile.id);
  const socialRows = db
    .prepare("SELECT * FROM social_icons WHERE profile_id = ? ORDER BY position ASC")
    .all(profile.id);

  return {
    profile,
    links: linkRows.map(mapLinkRow),
    socialIcons: socialRows.map(mapSocialRow),
  };
}

export function getAnalyticsForProfile(profileId: string, range: string): AnalyticsSummary {
  const db = getDb();
  const days =
    range === "7d" ? 7 : range === "90d" ? 90 : range === "all" ? 3650 : 30;
  const sinceIso =
    range === "all"
      ? "1970-01-01T00:00:00.000Z"
      : new Date(Date.now() - days * 86400000).toISOString();

  const totalsRow = db
    .prepare(`
      SELECT
        SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as views,
        SUM(CASE WHEN event_type = 'link_click' THEN 1 ELSE 0 END) as clicks,
        SUM(CASE WHEN event_type = 'social_click' THEN 1 ELSE 0 END) as social_clicks
      FROM analytics_events
      WHERE profile_id = ? AND created_at >= ?
    `)
    .get(profileId, sinceIso) as Record<string, unknown>;

  const subRow = db
    .prepare("SELECT COUNT(*) as count FROM email_subscribers WHERE profile_id = ?")
    .get(profileId) as { count: number };

  const views = Number(totalsRow?.views ?? 0);
  const clicks = Number(totalsRow?.clicks ?? 0);
  const socialClicks = Number(totalsRow?.social_clicks ?? 0);
  const subscribers = Number(subRow?.count ?? 0);
  const ctr = views > 0 ? Math.round((clicks / views) * 1000) / 10 : 0;

  // Timeseries bucketed by UTC date
  const tsDays = range === "all" ? 30 : Math.min(days, 90);
  const tsSince = new Date(Date.now() - (tsDays - 1) * 86400000);
  tsSince.setUTCHours(0, 0, 0, 0);

  const tsRows = db
    .prepare(`
      SELECT substr(created_at, 1, 10) as day,
        SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as views,
        SUM(CASE WHEN event_type = 'link_click' THEN 1 ELSE 0 END) as clicks
      FROM analytics_events
      WHERE profile_id = ? AND created_at >= ?
      GROUP BY day
      ORDER BY day ASC
    `)
    .all(profileId, tsSince.toISOString());

  const byDay = new Map<string, { views: number; clicks: number }>();
  tsRows.forEach((r) => {
    byDay.set(String(r.day), {
      views: Number(r.views ?? 0),
      clicks: Number(r.clicks ?? 0),
    });
  });

  const timeseries: AnalyticsSummary["timeseries"] = [];
  for (let i = 0; i < tsDays; i++) {
    const d = new Date(tsSince.getTime() + i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const vals = byDay.get(key) ?? { views: 0, clicks: 0 };
    timeseries.push({ date: key, label, views: vals.views, clicks: vals.clicks });
  }

  // Top links
  const topLinkRows = db
    .prepare(`
      SELECT l.id, l.title, l.url, l.click_count as total_all_time,
        COUNT(e.id) as period_clicks
      FROM links l
      LEFT JOIN analytics_events e
        ON e.link_id = l.id AND e.event_type = 'link_click' AND e.created_at >= ?
      WHERE l.profile_id = ? AND l.type = 'link'
      GROUP BY l.id
      ORDER BY period_clicks DESC, l.click_count DESC
      LIMIT 8
    `)
    .all(sinceIso, profileId);

  const totalPeriodLinkClicks = topLinkRows.reduce(
    (sum, r) => sum + Number(r.period_clicks ?? 0),
    0
  );
  const topLinks = topLinkRows.map((r) => {
    const c = Number(r.period_clicks ?? 0);
    return {
      id: String(r.id),
      title: String(r.title || "Untitled link"),
      url: String(r.url || ""),
      clicks: c,
      totalAllTime: Number(r.total_all_time ?? 0),
      share: totalPeriodLinkClicks > 0 ? Math.round((c / totalPeriodLinkClicks) * 100) : 0,
    };
  });

  // Devices
  const devRows = db
    .prepare(`
      SELECT device_type, COUNT(*) as count
      FROM analytics_events
      WHERE profile_id = ? AND created_at >= ?
      GROUP BY device_type
      ORDER BY count DESC
    `)
    .all(profileId, sinceIso);
  const totalDev = devRows.reduce((s, r) => s + Number(r.count ?? 0), 0);
  const devices = devRows.map((r) => ({
    device: String(r.device_type || "desktop"),
    count: Number(r.count ?? 0),
    percent: totalDev > 0 ? Math.round((Number(r.count ?? 0) / totalDev) * 100) : 0,
  }));

  // Referrers
  const refRows = db
    .prepare(`
      SELECT referrer, COUNT(*) as count
      FROM analytics_events
      WHERE profile_id = ? AND event_type = 'page_view' AND created_at >= ?
      GROUP BY referrer
      ORDER BY count DESC
      LIMIT 6
    `)
    .all(profileId, sinceIso);
  const totalRef = refRows.reduce((s, r) => s + Number(r.count ?? 0), 0);
  const referrers = refRows.map((r) => ({
    referrer: String(r.referrer || "direct"),
    count: Number(r.count ?? 0),
    percent: totalRef > 0 ? Math.round((Number(r.count ?? 0) / totalRef) * 100) : 0,
  }));

  // Recent activity
  const recentRows = db
    .prepare(`
      SELECT e.id, e.event_type, e.referrer, e.device_type, e.created_at, l.title as link_title
      FROM analytics_events e
      LEFT JOIN links l ON l.id = e.link_id
      WHERE e.profile_id = ?
      ORDER BY e.created_at DESC
      LIMIT 15
    `)
    .all(profileId);
  const recentEvents = recentRows.map((r) => ({
    id: String(r.id),
    eventType: String(r.event_type),
    linkTitle: r.link_title ? String(r.link_title) : null,
    referrer: String(r.referrer || "direct"),
    deviceType: String(r.device_type || "desktop"),
    createdAt: String(r.created_at),
  }));

  return {
    range,
    totals: { views, clicks, socialClicks, subscribers, ctr },
    timeseries,
    topLinks,
    devices,
    referrers,
    recentEvents,
  };
}

export function getSubscribersForProfile(profileId: string): SubscriberItem[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM email_subscribers WHERE profile_id = ? ORDER BY created_at DESC")
    .all(profileId);
  return rows.map((r) => ({
    id: String(r.id),
    profileId: String(r.profile_id),
    email: String(r.email),
    name: String(r.name ?? ""),
    createdAt: String(r.created_at),
  }));
}
