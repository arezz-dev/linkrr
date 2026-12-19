"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Code2,
  ImagePlus,
  Layout,
  Palette,
  RotateCcw,
  Sparkles,
  Square,
  Type,
  X,
} from "lucide-react";
import type {
  AvatarShape,
  BackgroundType,
  ButtonHoverEffect,
  ButtonStyle,
  EntryAnimation,
  FontFamilyId,
  ParticleEffect,
  PatternType,
  Profile,
  SocialStyle,
  ThemeConfig,
} from "@/lib/types";
import {
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  getTemplateById,
} from "@/lib/templates";

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}

function Accordion({
  title,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-white border border-[#E6E1D8] overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FCFBF8] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 font-extrabold text-sm">
          <span className="w-8 h-8 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center text-[#111110]">
            {icon}
          </span>
          {title}
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#7A766D]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#7A766D]" />
        )}
      </button>
      {open && (
        <div className="px-5 pb-5 pt-2 border-t border-[#F0ECE4] space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}

function ColorInput({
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
      <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
        {label}
      </label>
      <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8]">
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#111110"}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded-md cursor-pointer border-0 bg-transparent p-0 shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-xs font-mono font-semibold focus:outline-none"
        />
      </div>
    </div>
  );
}

function SliderInput({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="uppercase tracking-wider text-[#7A766D]">{label}</span>
        <span className="font-mono text-[#111110]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}

export function StudioDesignTab({
  profile,
  onUpdateProfile,
  onUpdateTheme,
  onToast,
}: {
  profile: Profile;
  onUpdateProfile: (patch: Partial<Profile>) => void;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onToast: (msg: string, tone?: "ok" | "err") => void;
}) {
  const theme = profile.themeConfig;
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    background: true,
    buttons: true,
    typography: false,
    layout: false,
    effects: false,
    css: false,
  });

  const toggle = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const resetToTemplate = () => {
    const tpl = getTemplateById(profile.themeId);
    onUpdateTheme(tpl.themeConfig);
    onToast(`Reset to ${tpl.name} defaults.`);
  };

  return (
    <div className="space-y-4 pb-16">
      <div className="flex items-center justify-between px-1">
        <div>
          <h3 className="font-extrabold text-sm">Full Design Studio</h3>
          <p className="text-xs text-[#7A766D]">
            Every tweak updates your preview & public page instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={resetToTemplate}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#E6E1D8] hover:border-[#111110] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* BACKGROUND */}
      <Accordion
        title="Background & Pattern"
        icon={<Palette className="w-4 h-4" />}
        open={openSections.background}
        onToggle={() => toggle("background")}
      >
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {(
            [
              { id: "solid", label: "Solid" },
              { id: "gradient", label: "Gradient" },
              { id: "animated-gradient", label: "Animated" },
              { id: "pattern", label: "Pattern" },
              { id: "image", label: "Image" },
            ] as Array<{ id: BackgroundType; label: string }>
          ).map((bt) => (
            <button
              key={bt.id}
              type="button"
              onClick={() => onUpdateTheme({ backgroundType: bt.id })}
              className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                theme.backgroundType === bt.id
                  ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                  : "bg-[#FAF8F4] border-[#E6E1D8]"
              }`}
            >
              {bt.label}
            </button>
          ))}
        </div>

        {theme.backgroundType === "solid" && (
          <ColorInput
            label="Background Color"
            value={theme.backgroundColor}
            onChange={(v) => onUpdateTheme({ backgroundColor: v })}
          />
        )}

        {(theme.backgroundType === "gradient" ||
          theme.backgroundType === "animated-gradient") && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
                Quick Palettes
              </span>
              <div className="grid grid-cols-4 gap-2">
                {GRADIENT_PRESETS.map((gp) => (
                  <button
                    key={gp.name}
                    type="button"
                    onClick={() =>
                      onUpdateTheme({
                        gradientColor1: gp.c1,
                        gradientColor2: gp.c2,
                        gradientColor3: gp.c3,
                        gradientAngle: gp.angle,
                      })
                    }
                    className="h-9 rounded-xl border border-black/10 cursor-pointer transition-transform hover:scale-105"
                    style={{
                      background: `linear-gradient(${gp.angle}deg, ${gp.c1}, ${gp.c2}, ${gp.c3})`,
                    }}
                    title={gp.name}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <ColorInput
                label="Stop 1"
                value={theme.gradientColor1}
                onChange={(v) => onUpdateTheme({ gradientColor1: v })}
              />
              <ColorInput
                label="Stop 2"
                value={theme.gradientColor2}
                onChange={(v) => onUpdateTheme({ gradientColor2: v })}
              />
              <ColorInput
                label="Stop 3"
                value={theme.gradientColor3}
                onChange={(v) => onUpdateTheme({ gradientColor3: v })}
              />
            </div>
            <SliderInput
              label="Gradient Angle"
              value={theme.gradientAngle}
              min={0}
              max={360}
              unit="°"
              onChange={(v) => onUpdateTheme({ gradientAngle: v })}
            />
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={theme.gradientRadial}
                onChange={(e) => onUpdateTheme({ gradientRadial: e.target.checked })}
                className="accent-[#111110] w-4 h-4"
              />
              Use radial spotlight gradient
            </label>
          </div>
        )}

        {theme.backgroundType === "pattern" && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {(
                [
                  "dots",
                  "grid",
                  "diagonal",
                  "stripes",
                  "cross",
                  "checker",
                  "waves",
                  "mesh",
                  "aurora",
                ] as PatternType[]
              ).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => onUpdateTheme({ patternType: pt })}
                  className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border cursor-pointer ${
                    theme.patternType === pt
                      ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                      : "bg-[#FAF8F4] border-[#E6E1D8]"
                  }`}
                >
                  {pt}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ColorInput
                label="Base Color"
                value={theme.backgroundColor}
                onChange={(v) => onUpdateTheme({ backgroundColor: v })}
              />
              <ColorInput
                label="Pattern Color"
                value={theme.patternColor}
                onChange={(v) => onUpdateTheme({ patternColor: v })}
              />
            </div>
            <SliderInput
              label="Pattern Opacity"
              value={Math.round(theme.patternOpacity * 100)}
              min={2}
              max={60}
              unit="%"
              onChange={(v) => onUpdateTheme({ patternOpacity: v / 100 })}
            />
          </div>
        )}

        {theme.backgroundType === "image" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="flex-1 py-3 px-4 rounded-xl bg-[#FAF8F4] border border-dashed border-[#C7C0B3] hover:border-[#111110] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {theme.backgroundImageUrl ? "Replace background image" : "Upload background image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const url = await uploadImage(f);
                      onUpdateTheme({ backgroundImageUrl: url });
                      onToast("Background image uploaded!");
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : "Upload failed", "err");
                    }
                  }}
                />
              </label>
              {theme.backgroundImageUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateTheme({ backgroundImageUrl: "" })}
                  className="p-3 rounded-xl border border-[#E6E1D8] hover:bg-red-50 text-red-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <SliderInput
              label="Image Blur"
              value={theme.backgroundImageBlur}
              min={0}
              max={24}
              unit="px"
              onChange={(v) => onUpdateTheme({ backgroundImageBlur: v })}
            />
            <div className="grid grid-cols-2 gap-3 items-end">
              <ColorInput
                label="Overlay Tint"
                value={theme.backgroundImageOverlay}
                onChange={(v) => onUpdateTheme({ backgroundImageOverlay: v })}
              />
              <SliderInput
                label="Overlay Strength"
                value={Math.round(theme.backgroundImageOverlayOpacity * 100)}
                min={0}
                max={90}
                unit="%"
                onChange={(v) => onUpdateTheme({ backgroundImageOverlayOpacity: v / 100 })}
              />
            </div>
          </div>
        )}

        <label className="flex items-center gap-2 text-xs font-bold pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={theme.backgroundNoise}
            onChange={(e) => onUpdateTheme({ backgroundNoise: e.target.checked })}
            className="accent-[#111110] w-4 h-4"
          />
          Add subtle film grain texture
        </label>
      </Accordion>

      {/* BUTTONS */}
      <Accordion
        title="Buttons & Accent"
        icon={<Square className="w-4 h-4" />}
        open={openSections.buttons}
        onToggle={() => toggle("buttons")}
      >
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
            Button Style
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "fill", label: "Solid Fill" },
                { id: "outline", label: "Outline" },
                { id: "glass", label: "Glass" },
                { id: "hard-shadow", label: "Hard Shadow" },
                { id: "soft-shadow", label: "Soft Shadow" },
                { id: "soft", label: "Soft Tint" },
                { id: "gradient", label: "Gradient" },
                { id: "minimal-line", label: "Underline" },
                { id: "pill-split", label: "Pill Split" },
              ] as Array<{ id: ButtonStyle; label: string }>
            ).map((bs) => (
              <button
                key={bs.id}
                type="button"
                onClick={() => onUpdateTheme({ buttonStyle: bs.id })}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                  theme.buttonStyle === bs.id
                    ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                    : "bg-[#FAF8F4] border-[#E6E1D8]"
                }`}
              >
                {bs.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <ColorInput
            label="Button BG"
            value={theme.buttonBgColor}
            onChange={(v) => onUpdateTheme({ buttonBgColor: v })}
          />
          <ColorInput
            label="Button Text"
            value={theme.buttonTextColor}
            onChange={(v) => onUpdateTheme({ buttonTextColor: v })}
          />
          <ColorInput
            label="Border"
            value={theme.buttonBorderColor}
            onChange={(v) => onUpdateTheme({ buttonBorderColor: v })}
          />
          <ColorInput
            label="Shadow / Glow"
            value={theme.buttonShadowColor}
            onChange={(v) => onUpdateTheme({ buttonShadowColor: v })}
          />
          <ColorInput
            label="Accent Color"
            value={theme.accentColor}
            onChange={(v) => onUpdateTheme({ accentColor: v })}
          />
          {theme.buttonStyle === "gradient" && (
            <ColorInput
              label="Grad End"
              value={theme.buttonGradientColor2}
              onChange={(v) => onUpdateTheme({ buttonGradientColor2: v })}
            />
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <SliderInput
            label="Corner Radius"
            value={Math.min(40, theme.buttonRadius)}
            min={0}
            max={40}
            unit="px"
            onChange={(v) => onUpdateTheme({ buttonRadius: v === 40 ? 999 : v })}
          />
          <SliderInput
            label="Border Width"
            value={theme.buttonBorderWidth}
            min={0}
            max={5}
            unit="px"
            onChange={(v) => onUpdateTheme({ buttonBorderWidth: v })}
          />
          <SliderInput
            label="Shadow Depth"
            value={theme.buttonShadowStrength}
            min={0}
            max={4}
            onChange={(v) => onUpdateTheme({ buttonShadowStrength: v })}
          />
          <SliderInput
            label="Opacity"
            value={Math.round(theme.buttonOpacity * 100)}
            min={10}
            max={100}
            unit="%"
            onChange={(v) => onUpdateTheme({ buttonOpacity: v / 100 })}
          />
          <SliderInput
            label="Vertical Padding"
            value={theme.buttonPaddingY}
            min={10}
            max={26}
            unit="px"
            onChange={(v) => onUpdateTheme({ buttonPaddingY: v })}
          />
          <SliderInput
            label="Gap Between Links"
            value={theme.buttonGap}
            min={6}
            max={28}
            unit="px"
            onChange={(v) => onUpdateTheme({ buttonGap: v })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
            Hover Effect
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {(["none", "lift", "scale", "slide", "glow", "invert"] as ButtonHoverEffect[]).map(
              (hf) => (
                <button
                  key={hf}
                  type="button"
                  onClick={() => onUpdateTheme({ buttonHoverEffect: hf })}
                  className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border cursor-pointer ${
                    theme.buttonHoverEffect === hf
                      ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                      : "bg-[#FAF8F4] border-[#E6E1D8]"
                  }`}
                >
                  {hf}
                </button>
              )
            )}
          </div>
        </div>
      </Accordion>

      {/* TYPOGRAPHY */}
      <Accordion
        title="Typography & Colors"
        icon={<Type className="w-4 h-4" />}
        open={openSections.typography}
        onToggle={() => toggle("typography")}
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Heading Font
            </label>
            <select
              value={theme.headingFont}
              onChange={(e) =>
                onUpdateTheme({ headingFont: e.target.value as FontFamilyId })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-bold"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} ({f.category})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Body Font
            </label>
            <select
              value={theme.bodyFont}
              onChange={(e) =>
                onUpdateTheme({ bodyFont: e.target.value as FontFamilyId })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-bold"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} ({f.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ColorInput
            label="Heading Text"
            value={theme.textColor}
            onChange={(v) => onUpdateTheme({ textColor: v })}
          />
          <ColorInput
            label="Bio / Muted Text"
            value={theme.mutedTextColor}
            onChange={(v) => onUpdateTheme({ mutedTextColor: v })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <SliderInput
            label="Title Size"
            value={theme.titleSize}
            min={18}
            max={42}
            unit="px"
            onChange={(v) => onUpdateTheme({ titleSize: v })}
          />
          <SliderInput
            label="Bio Size"
            value={theme.bioSize}
            min={12}
            max={20}
            unit="px"
            onChange={(v) => onUpdateTheme({ bioSize: v })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl border border-[#E6E1D8] p-0.5 bg-[#FAF8F4]">
            {(["center", "left"] as const).map((al) => (
              <button
                key={al}
                type="button"
                onClick={() => onUpdateTheme({ textAlign: al })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  theme.textAlign === al
                    ? "bg-[#111110] text-[#D4FF3F]"
                    : "text-[#5F5C55]"
                }`}
              >
                Align {al}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={theme.uppercaseTitles}
              onChange={(e) => onUpdateTheme({ uppercaseTitles: e.target.checked })}
              className="accent-[#111110] w-4 h-4"
            />
            Uppercase heading
          </label>
        </div>
      </Accordion>

      {/* LAYOUT, AVATAR & BANNER */}
      <Accordion
        title="Avatar, Banner & Card Frame"
        icon={<Layout className="w-4 h-4" />}
        open={openSections.layout}
        onToggle={() => toggle("layout")}
      >
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
            Avatar Shape
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {(["circle", "rounded", "square", "arch", "hexagon"] as AvatarShape[]).map(
              (sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => onUpdateTheme({ avatarShape: sh })}
                  className={`py-2 rounded-xl text-[11px] font-bold capitalize border cursor-pointer ${
                    theme.avatarShape === sh
                      ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                      : "bg-[#FAF8F4] border-[#E6E1D8]"
                  }`}
                >
                  {sh}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <SliderInput
            label="Avatar Size"
            value={theme.avatarSize}
            min={64}
            max={140}
            unit="px"
            onChange={(v) => onUpdateTheme({ avatarSize: v })}
          />
          <SliderInput
            label="Avatar Ring"
            value={theme.avatarBorderWidth}
            min={0}
            max={8}
            unit="px"
            onChange={(v) => onUpdateTheme({ avatarBorderWidth: v })}
          />
        </div>
        <ColorInput
          label="Avatar Ring Color"
          value={theme.avatarBorderColor}
          onChange={(v) => onUpdateTheme({ avatarBorderColor: v })}
        />

        {/* Banner upload */}
        <div className="space-y-2 pt-2 border-t border-[#F0ECE4]">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
            Cover Banner Image
          </label>
          <div className="flex items-center gap-2">
            <label className="flex-1 py-2.5 px-3 rounded-xl bg-[#FAF8F4] border border-dashed border-[#C7C0B3] hover:border-[#111110] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              {profile.bannerUrl ? "Replace banner" : "Upload cover banner"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const url = await uploadImage(f);
                    onUpdateProfile({ bannerUrl: url });
                    onToast("Banner uploaded!");
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : "Upload failed", "err");
                  }
                }}
              />
            </label>
            {profile.bannerUrl && (
              <button
                type="button"
                onClick={() => onUpdateProfile({ bannerUrl: "" })}
                className="p-2.5 rounded-xl border border-[#E6E1D8] hover:bg-red-50 text-red-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {profile.bannerUrl && (
            <SliderInput
              label="Banner Height"
              value={theme.bannerHeight}
              min={90}
              max={240}
              unit="px"
              onChange={(v) => onUpdateTheme({ bannerHeight: v })}
            />
          )}
        </div>

        {/* Page Frame */}
        <div className="space-y-3 pt-2 border-t border-[#F0ECE4]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Page Frame Style
            </span>
            <div className="flex rounded-xl border border-[#E6E1D8] p-0.5 bg-[#FAF8F4]">
              {(["open", "card"] as const).map((fs) => (
                <button
                  key={fs}
                  type="button"
                  onClick={() => onUpdateTheme({ frameStyle: fs })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    theme.frameStyle === fs
                      ? "bg-[#111110] text-[#D4FF3F]"
                      : "text-[#5F5C55]"
                  }`}
                >
                  {fs}
                </button>
              ))}
            </div>
          </div>
          {theme.frameStyle === "card" && (
            <div className="grid grid-cols-2 gap-3">
              <ColorInput
                label="Card BG"
                value={theme.frameBgColor}
                onChange={(v) => onUpdateTheme({ frameBgColor: v })}
              />
              <ColorInput
                label="Card Border"
                value={theme.frameBorderColor}
                onChange={(v) => onUpdateTheme({ frameBorderColor: v })}
              />
            </div>
          )}
          <SliderInput
            label="Content Max Width"
            value={theme.containerMaxWidth}
            min={380}
            max={680}
            step={10}
            unit="px"
            onChange={(v) => onUpdateTheme({ containerMaxWidth: v })}
          />
        </div>
      </Accordion>

      {/* EFFECTS & SOCIAL STYLE */}
      <Accordion
        title="Effects, Motion & Socials"
        icon={<Sparkles className="w-4 h-4" />}
        open={openSections.effects}
        onToggle={() => toggle("effects")}
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Ambient Particles
            </label>
            <select
              value={theme.particles}
              onChange={(e) =>
                onUpdateTheme({ particles: e.target.value as ParticleEffect })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-bold"
            >
              <option value="none">None</option>
              <option value="sparkles">Sparkles</option>
              <option value="stars">Stars</option>
              <option value="bubbles">Bubbles</option>
              <option value="snow">Snow</option>
              <option value="dots-float">Floating Dots</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Entry Animation
            </label>
            <select
              value={theme.entryAnimation}
              onChange={(e) =>
                onUpdateTheme({ entryAnimation: e.target.value as EntryAnimation })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-bold"
            >
              <option value="none">None</option>
              <option value="stagger">Staggered Fade</option>
              <option value="fade-up">Fade Up</option>
              <option value="pop">Pop In</option>
              <option value="slide">Slide In</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
            Social Icon Style
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {(["solid", "outline", "soft", "minimal", "brand"] as SocialStyle[]).map(
              (ss) => (
                <button
                  key={ss}
                  type="button"
                  onClick={() => onUpdateTheme({ socialStyle: ss })}
                  className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border cursor-pointer ${
                    theme.socialStyle === ss
                      ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                      : "bg-[#FAF8F4] border-[#E6E1D8]"
                  }`}
                >
                  {ss}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ColorInput
            label="Icon Color"
            value={theme.socialColor}
            onChange={(v) => onUpdateTheme({ socialColor: v })}
          />
          <ColorInput
            label="Icon BG"
            value={theme.socialBgColor}
            onChange={(v) => onUpdateTheme({ socialBgColor: v })}
          />
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-[#F0ECE4]">
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={profile.showShareButton}
              onChange={(e) => onUpdateProfile({ showShareButton: e.target.checked })}
              className="accent-[#111110] w-4 h-4"
            />
            Show Share / QR button on public page
          </label>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={profile.hideBranding}
              onChange={(e) => onUpdateProfile({ hideBranding: e.target.checked })}
              className="accent-[#111110] w-4 h-4"
            />
            Hide &ldquo;Made with linkrr&rdquo; footer badge
          </label>
        </div>
      </Accordion>

      {/* POWER USER CUSTOM CSS */}
      <Accordion
        title="Custom CSS (Advanced)"
        icon={<Code2 className="w-4 h-4" />}
        open={openSections.css}
        onToggle={() => toggle("css")}
      >
        <p className="text-xs text-[#7A766D] leading-relaxed">
          Target <code className="font-mono font-bold text-[#111110]">.linkrr-page</code>{" "}
          or <code className="font-mono font-bold text-[#111110]">.linkrr-link-btn</code>{" "}
          for complete creative freedom.
        </p>
        <textarea
          rows={6}
          value={theme.customCss}
          onChange={(e) => onUpdateTheme({ customCss: e.target.value })}
          placeholder={`.linkrr-link-btn {\n  letter-spacing: 0.04em;\n}`}
          className="w-full p-3.5 rounded-xl bg-[#111110] text-[#D4FF3F] font-mono text-xs leading-relaxed focus:outline-none"
        />
      </Accordion>
    </div>
  );
}
