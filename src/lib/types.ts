export type BackgroundType =
  | "solid"
  | "gradient"
  | "animated-gradient"
  | "pattern"
  | "image";

export type PatternType =
  | "none"
  | "dots"
  | "grid"
  | "diagonal"
  | "cross"
  | "waves"
  | "mesh"
  | "aurora"
  | "stripes"
  | "checker";

export type ButtonStyle =
  | "fill"
  | "outline"
  | "soft"
  | "glass"
  | "hard-shadow"
  | "soft-shadow"
  | "gradient"
  | "minimal-line"
  | "pill-split";

export type ButtonHoverEffect =
  | "none"
  | "lift"
  | "scale"
  | "glow"
  | "invert"
  | "slide";

export type AvatarShape =
  | "circle"
  | "rounded"
  | "square"
  | "arch"
  | "hexagon";

export type FontFamilyId =
  | "plus-jakarta"
  | "inter"
  | "space-grotesk"
  | "bricolage"
  | "syne"
  | "playfair"
  | "fraunces"
  | "dm-mono"
  | "outfit"
  | "caveat";

export type ParticleEffect =
  | "none"
  | "sparkles"
  | "stars"
  | "bubbles"
  | "snow"
  | "dots-float";

export type EntryAnimation =
  | "none"
  | "fade-up"
  | "stagger"
  | "pop"
  | "slide";

export type SocialStyle =
  | "solid"
  | "outline"
  | "minimal"
  | "soft"
  | "brand";

export type LinkBlockType =
  | "link"
  | "header"
  | "divider"
  | "text"
  | "email_capture"
  | "embed"
  | "countdown";

export type LinkLayout = "classic" | "compact" | "featured" | "card";

export type LinkAnimation =
  | "none"
  | "pulse"
  | "bounce"
  | "wiggle"
  | "shimmer"
  | "glow";

export interface ThemeConfig {
  // Background
  backgroundType: BackgroundType;
  backgroundColor: string;
  gradientColor1: string;
  gradientColor2: string;
  gradientColor3: string;
  gradientAngle: number;
  gradientRadial: boolean;
  patternType: PatternType;
  patternColor: string;
  patternOpacity: number;
  backgroundImageUrl: string;
  backgroundImageBlur: number;
  backgroundImageOverlay: string;
  backgroundImageOverlayOpacity: number;
  backgroundNoise: boolean;

  // Layout / Container
  containerMaxWidth: number;
  pagePaddingTop: number;
  frameStyle: "open" | "card";
  frameBgColor: string;
  frameBorderColor: string;
  frameBorderWidth: number;
  frameRadius: number;
  frameBackdropBlur: number;

  // Banner / Cover
  bannerHeight: number;
  bannerOverlayOpacity: number;

  // Avatar
  avatarShape: AvatarShape;
  avatarSize: number;
  avatarBorderWidth: number;
  avatarBorderColor: string;
  avatarShadow: boolean;

  // Typography
  headingFont: FontFamilyId;
  bodyFont: FontFamilyId;
  textColor: string;
  mutedTextColor: string;
  titleSize: number;
  bioSize: number;
  letterSpacing: number;
  uppercaseTitles: boolean;
  textAlign: "center" | "left";

  // Accent
  accentColor: string;

  // Buttons
  buttonStyle: ButtonStyle;
  buttonBgColor: string;
  buttonGradientColor2: string;
  buttonTextColor: string;
  buttonBorderColor: string;
  buttonBorderWidth: number;
  buttonRadius: number;
  buttonOpacity: number;
  buttonShadowColor: string;
  buttonShadowStrength: number;
  buttonHoverEffect: ButtonHoverEffect;
  buttonPaddingY: number;
  buttonGap: number;
  buttonFontWeight: number;

  // Social icons
  socialStyle: SocialStyle;
  socialColor: string;
  socialBgColor: string;
  socialSize: number;

  // Motion & FX
  particles: ParticleEffect;
  entryAnimation: EntryAnimation;

  // Power user
  customCss: string;
}

export interface LinkStyleOverride {
  layout?: LinkLayout;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  animation?: LinkAnimation;
  badgeText?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  hideIcon?: boolean;
  countdownTarget?: string;
  countdownLabel?: string;
  ctaText?: string;
  successMessage?: string;
  dividerStyle?: "solid" | "dashed" | "dotted" | "glow" | "space";
}

export interface LinkItem {
  id: string;
  profileId: string;
  type: LinkBlockType;
  title: string;
  url: string;
  subtitle: string;
  thumbnailUrl: string;
  icon: string;
  styleOverride: LinkStyleOverride;
  isActive: boolean;
  isPinned: boolean;
  isNsfw: boolean;
  openInNewTab: boolean;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  position: number;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export type SocialPlatform =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "x"
  | "github"
  | "linkedin"
  | "spotify"
  | "twitch"
  | "discord"
  | "email"
  | "website"
  | "pinterest"
  | "snapchat"
  | "threads"
  | "dribbble"
  | "behance"
  | "patreon"
  | "substack"
  | "telegram"
  | "whatsapp";

export interface SocialIconItem {
  id: string;
  profileId: string;
  platform: SocialPlatform;
  url: string;
  position: number;
  isActive: boolean;
}

export interface Profile {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  location: string;
  verified: boolean;
  themeId: string;
  themeConfig: ThemeConfig;
  seoTitle: string;
  seoDescription: string;
  hideBranding: boolean;
  showShareButton: boolean;
  socialPosition: "top" | "bottom";
  createdAt: string;
  updatedAt: string;
}

export interface PublicProfileData {
  profile: Omit<Profile, "userId">;
  links: LinkItem[];
  socialIcons: SocialIconItem[];
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category:
    | "Minimal"
    | "Creator"
    | "Dark & Neon"
    | "Editorial"
    | "Retro & Y2K"
    | "Nature"
    | "Gradient"
    | "Business"
    | "Music & Art";
  description: string;
  tags: string[];
  isFeatured: boolean;
  themeConfig: ThemeConfig;
}

export interface SubscriberItem {
  id: string;
  profileId: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  range: string;
  totals: {
    views: number;
    clicks: number;
    socialClicks: number;
    subscribers: number;
    ctr: number;
  };
  timeseries: Array<{
    date: string;
    label: string;
    views: number;
    clicks: number;
  }>;
  topLinks: Array<{
    id: string;
    title: string;
    url: string;
    clicks: number;
    totalAllTime: number;
    share: number;
  }>;
  devices: Array<{
    device: string;
    count: number;
    percent: number;
  }>;
  referrers: Array<{
    referrer: string;
    count: number;
    percent: number;
  }>;
  recentEvents: Array<{
    id: string;
    eventType: string;
    linkTitle: string | null;
    referrer: string;
    deviceType: string;
    createdAt: string;
  }>;
}
