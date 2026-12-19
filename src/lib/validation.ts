import { z } from "zod";

export const themeConfigSchema = z
  .object({
    backgroundType: z.enum([
      "solid",
      "gradient",
      "animated-gradient",
      "pattern",
      "image",
    ]),
    backgroundColor: z.string().max(40),
    gradientColor1: z.string().max(40),
    gradientColor2: z.string().max(40),
    gradientColor3: z.string().max(40),
    gradientAngle: z.number().min(0).max(360),
    gradientRadial: z.boolean(),
    patternType: z.enum([
      "none",
      "dots",
      "grid",
      "diagonal",
      "cross",
      "waves",
      "mesh",
      "aurora",
      "stripes",
      "checker",
    ]),
    patternColor: z.string().max(40),
    patternOpacity: z.number().min(0).max(1),
    backgroundImageUrl: z.string().max(2000),
    backgroundImageBlur: z.number().min(0).max(40),
    backgroundImageOverlay: z.string().max(40),
    backgroundImageOverlayOpacity: z.number().min(0).max(1),
    backgroundNoise: z.boolean(),

    containerMaxWidth: z.number().min(360).max(760),
    pagePaddingTop: z.number().min(16).max(120),
    frameStyle: z.enum(["open", "card"]),
    frameBgColor: z.string().max(40),
    frameBorderColor: z.string().max(40),
    frameBorderWidth: z.number().min(0).max(8),
    frameRadius: z.number().min(0).max(48),
    frameBackdropBlur: z.number().min(0).max(40),

    bannerHeight: z.number().min(80).max(280),
    bannerOverlayOpacity: z.number().min(0).max(1),

    avatarShape: z.enum(["circle", "rounded", "square", "arch", "hexagon"]),
    avatarSize: z.number().min(60).max(160),
    avatarBorderWidth: z.number().min(0).max(10),
    avatarBorderColor: z.string().max(40),
    avatarShadow: z.boolean(),

    headingFont: z.enum([
      "plus-jakarta",
      "inter",
      "space-grotesk",
      "bricolage",
      "syne",
      "playfair",
      "fraunces",
      "dm-mono",
      "outfit",
      "caveat",
    ]),
    bodyFont: z.enum([
      "plus-jakarta",
      "inter",
      "space-grotesk",
      "bricolage",
      "syne",
      "playfair",
      "fraunces",
      "dm-mono",
      "outfit",
      "caveat",
    ]),
    textColor: z.string().max(40),
    mutedTextColor: z.string().max(40),
    titleSize: z.number().min(16).max(48),
    bioSize: z.number().min(12).max(22),
    letterSpacing: z.number().min(-0.08).max(0.2),
    uppercaseTitles: z.boolean(),
    textAlign: z.enum(["center", "left"]),

    accentColor: z.string().max(40),

    buttonStyle: z.enum([
      "fill",
      "outline",
      "soft",
      "glass",
      "hard-shadow",
      "soft-shadow",
      "gradient",
      "minimal-line",
      "pill-split",
    ]),
    buttonBgColor: z.string().max(40),
    buttonGradientColor2: z.string().max(40),
    buttonTextColor: z.string().max(40),
    buttonBorderColor: z.string().max(40),
    buttonBorderWidth: z.number().min(0).max(6),
    buttonRadius: z.number().min(0).max(999),
    buttonOpacity: z.number().min(0.05).max(1),
    buttonShadowColor: z.string().max(40),
    buttonShadowStrength: z.number().min(0).max(4),
    buttonHoverEffect: z.enum(["none", "lift", "scale", "glow", "invert", "slide"]),
    buttonPaddingY: z.number().min(8).max(28),
    buttonGap: z.number().min(4).max(32),
    buttonFontWeight: z.number().min(400).max(800),

    socialStyle: z.enum(["solid", "outline", "minimal", "soft", "brand"]),
    socialColor: z.string().max(40),
    socialBgColor: z.string().max(40),
    socialSize: z.number().min(28).max(56),

    particles: z.enum([
      "none",
      "sparkles",
      "stars",
      "bubbles",
      "snow",
      "dots-float",
    ]),
    entryAnimation: z.enum(["none", "fade-up", "stagger", "pop", "slide"]),
    customCss: z.string().max(8000),
  })
  .partial();

export const linkStyleOverrideSchema = z
  .object({
    layout: z.enum(["classic", "compact", "featured", "card"]).optional(),
    bgColor: z.string().max(40).optional(),
    textColor: z.string().max(40).optional(),
    borderColor: z.string().max(40).optional(),
    animation: z
      .enum(["none", "pulse", "bounce", "wiggle", "shimmer", "glow"])
      .optional(),
    badgeText: z.string().max(24).optional(),
    badgeColor: z.string().max(40).optional(),
    badgeTextColor: z.string().max(40).optional(),
    hideIcon: z.boolean().optional(),
    countdownTarget: z.string().max(64).optional(),
    countdownLabel: z.string().max(60).optional(),
    ctaText: z.string().max(40).optional(),
    successMessage: z.string().max(120).optional(),
    dividerStyle: z
      .enum(["solid", "dashed", "dotted", "glow", "space"])
      .optional(),
  })
  .optional();

export const signupSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
  username: z.string().min(3).max(30),
  displayName: z.string().max(60).optional(),
  templateId: z.string().max(60).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const profileUpdateSchema = z
  .object({
    username: z.string().min(3).max(30).optional(),
    displayName: z.string().max(80).optional(),
    bio: z.string().max(400).optional(),
    avatarUrl: z.string().max(300000).optional(),
    bannerUrl: z.string().max(300000).optional(),
    location: z.string().max(80).optional(),
    verified: z.boolean().optional(),
    themeId: z.string().max(60).optional(),
    themeConfig: themeConfigSchema.optional(),
    seoTitle: z.string().max(120).optional(),
    seoDescription: z.string().max(300).optional(),
    hideBranding: z.boolean().optional(),
    showShareButton: z.boolean().optional(),
    socialPosition: z.enum(["top", "bottom"]).optional(),
  })
  .strict();

export const linkCreateSchema = z.object({
  type: z
    .enum(["link", "header", "divider", "text", "email_capture", "embed", "countdown"])
    .default("link"),
  title: z.string().max(140).default("New Link"),
  url: z.string().max(2000).default(""),
  subtitle: z.string().max(240).default(""),
  thumbnailUrl: z.string().max(300000).default(""),
  icon: z.string().max(40).default(""),
  styleOverride: linkStyleOverrideSchema,
  isActive: z.boolean().default(true),
  isPinned: z.boolean().default(false),
  isNsfw: z.boolean().default(false),
  openInNewTab: z.boolean().default(true),
  scheduledStart: z.string().nullable().optional(),
  scheduledEnd: z.string().nullable().optional(),
});

export const linkUpdateSchema = z.object({
  type: z
    .enum(["link", "header", "divider", "text", "email_capture", "embed", "countdown"])
    .optional(),
  title: z.string().max(140).optional(),
  url: z.string().max(2000).optional(),
  subtitle: z.string().max(240).optional(),
  thumbnailUrl: z.string().max(300000).optional(),
  icon: z.string().max(40).optional(),
  styleOverride: linkStyleOverrideSchema,
  isActive: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  isNsfw: z.boolean().optional(),
  openInNewTab: z.boolean().optional(),
  scheduledStart: z.string().nullable().optional(),
  scheduledEnd: z.string().nullable().optional(),
});

export const socialReplaceSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        platform: z.enum([
          "instagram",
          "tiktok",
          "youtube",
          "x",
          "github",
          "linkedin",
          "spotify",
          "twitch",
          "discord",
          "email",
          "website",
          "pinterest",
          "snapchat",
          "threads",
          "dribbble",
          "behance",
          "patreon",
          "substack",
          "telegram",
          "whatsapp",
        ]),
        url: z.string().max(500),
        isActive: z.boolean().default(true),
      })
    )
    .max(25),
});
