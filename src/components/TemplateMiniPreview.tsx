"use client";

import type { LinkItem, TemplateDefinition } from "@/lib/types";
import { ProfileRenderer } from "./ProfileRenderer";

const SAMPLE_LINKS: LinkItem[] = [
  {
    id: "tpl-1",
    profileId: "tpl",
    type: "link",
    title: "Latest Release",
    url: "#",
    subtitle: "",
    thumbnailUrl: "",
    icon: "sparkles",
    styleOverride: {},
    isActive: true,
    isPinned: false,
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
    id: "tpl-2",
    profileId: "tpl",
    type: "link",
    title: "Portfolio & Work",
    url: "#",
    subtitle: "",
    thumbnailUrl: "",
    icon: "briefcase",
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
    id: "tpl-3",
    profileId: "tpl",
    type: "link",
    title: "Shop & Presets",
    url: "#",
    subtitle: "",
    thumbnailUrl: "",
    icon: "shopping-bag",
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

export function TemplateMiniPreview({
  template,
  className = "",
}: {
  template: TemplateDefinition;
  className?: string;
}) {
  const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${template.themeConfig.accentColor}"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="${template.themeConfig.textColor === template.themeConfig.accentColor ? template.themeConfig.backgroundColor : "#111110"}" font-family="system-ui,sans-serif" font-weight="800" font-size="40">${template.name.slice(0, 2).toUpperCase()}</text></svg>`;

  return (
    <div className={`w-full h-full overflow-hidden pointer-events-none select-none ${className}`}>
      <ProfileRenderer
        compact
        isPreview
        profile={{
          id: template.id,
          username: template.id.replace(/-/g, "_"),
          displayName: template.name,
          bio: template.description,
          avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg)}`,
          bannerUrl: "",
          location: "",
          verified: template.isFeatured,
          themeId: template.id,
          themeConfig: template.themeConfig,
          seoTitle: "",
          seoDescription: "",
          hideBranding: true,
          showShareButton: false,
          socialPosition: "top",
          createdAt: "",
          updatedAt: "",
        }}
        links={SAMPLE_LINKS}
        socialIcons={[
          { id: "s1", profileId: "tpl", platform: "instagram", url: "#", position: 0, isActive: true },
          { id: "s2", profileId: "tpl", platform: "youtube", url: "#", position: 1, isActive: true },
          { id: "s3", profileId: "tpl", platform: "x", url: "#", position: 2, isActive: true },
        ]}
      />
    </div>
  );
}
