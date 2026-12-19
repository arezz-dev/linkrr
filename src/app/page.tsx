import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  GripVertical,
  Mail,
  Palette,
  QrCode,
  Sliders,
  Sparkles,
} from "lucide-react";
import { LinkrrLogo } from "@/components/LinkrrLogo";
import {
  ClaimHandleBar,
  HeroTemplateShowcase,
} from "@/components/LandingInteractive";
import { TemplateMiniPreview } from "@/components/TemplateMiniPreview";
import { getFeaturedProfiles } from "@/lib/db";
import { TEMPLATES } from "@/lib/templates";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const exampleProfiles = getFeaturedProfiles();
  const showcaseTemplates = TEMPLATES.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#111110]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/85 backdrop-blur-md border-b border-[#E6E1D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <LinkrrLogo size="md" />
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#5F5C55]">
              <Link href="/templates" className="hover:text-[#111110] transition-colors">
                Templates
              </Link>
              <a href="#features" className="hover:text-[#111110] transition-colors">
                Features
              </a>
              <a href="#examples" className="hover:text-[#111110] transition-colors">
                Examples
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-bold text-[#111110] hover:bg-[#EFEBE2] transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-sm font-extrabold hover:opacity-90 transition-opacity"
            >
              Sign up free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4FF3F] border border-[#111110]/15 text-xs font-extrabold uppercase tracking-wider text-[#111110]">
              <Sparkles className="w-3.5 h-3.5" />
              14 Designer Templates · Unlimited Styling
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.04em] leading-[1.02]">
              One link for{" "}
              <span className="relative inline-block">
                <span className="relative z-10">everything</span>
                <span className="absolute left-0 right-0 bottom-1.5 h-4 bg-[#D4FF3F] -z-0 -rotate-1 rounded-sm" />
              </span>{" "}
              you make.
            </h1>

            <p className="text-lg sm:text-xl text-[#5F5C55] max-w-xl leading-relaxed">
              Claim your custom{" "}
              <span className="font-bold text-[#111110]">linkrr.com/your_name</span>{" "}
              page. Customize every gradient, font, button shadow, animation, embed,
              and track real clicks from one studio.
            </p>

            <ClaimHandleBar />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-[#5F5C55]">
              <span>Free custom URL</span>
              <span className="text-[#C8C2B8]">•</span>
              <span>Real SQLite backend</span>
              <span className="text-[#C8C2B8]">•</span>
              <span>Live analytics & QR codes</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <HeroTemplateShowcase templates={TEMPLATES} />
          </div>
        </div>
      </section>

      {/* Template Gallery Section */}
      <section className="py-20 bg-white border-y border-[#E6E1D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5F5C55]">
                Start with craft
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                Pick a template, then make it unmistakably yours.
              </h2>
            </div>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#111110] hover:gap-2.5 transition-all shrink-0"
            >
              Browse all {TEMPLATES.length} templates
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showcaseTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-3xl border border-[#E6E1D8] bg-[#FAF8F4] overflow-hidden flex flex-col hover:border-[#111110] transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-[290px] w-full overflow-hidden border-b border-[#E6E1D8]">
                  <TemplateMiniPreview template={tpl} />
                  <Link
                    href={`/signup?template=${tpl.id}`}
                    className="absolute inset-x-4 bottom-4 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold text-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-lg"
                  >
                    Use {tpl.name}
                  </Link>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm truncate">{tpl.name}</h3>
                    <p className="text-xs text-[#5F5C55] truncate">{tpl.category}</p>
                  </div>
                  <Link
                    href={`/signup?template=${tpl.id}`}
                    className="w-8 h-8 rounded-full border border-[#E6E1D8] bg-white flex items-center justify-center group-hover:bg-[#111110] group-hover:text-[#D4FF3F] group-hover:border-[#111110] transition-colors shrink-0"
                    aria-label={`Use ${tpl.name} template`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="max-w-2xl mb-14 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5F5C55]">
            Built for control freaks
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-tight">
            Customize down to the last pixel and shadow.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 rounded-3xl bg-[#111110] text-white p-8 flex flex-col justify-between min-h-[260px]">
            <div className="w-11 h-11 rounded-2xl bg-[#D4FF3F] text-[#111110] flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div className="space-y-2 mt-8">
              <h3 className="text-2xl font-extrabold tracking-tight">
                Deep Visual Theme Engine + Custom CSS
              </h3>
              <p className="text-white/70 max-w-xl leading-relaxed">
                Solid colors, 3-stop radial & animated gradients, 9 geometric patterns,
                custom uploaded backgrounds with blur & overlay, 9 button architectures,
                10 Google Fonts, avatar shapes, ambient particles, and a live Custom CSS
                box for power users.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#D4FF3F] text-[#111110] p-8 flex flex-col justify-between min-h-[260px]">
            <div className="w-11 h-11 rounded-2xl bg-[#111110] text-[#D4FF3F] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="space-y-2 mt-8">
              <h3 className="text-2xl font-extrabold tracking-tight">Real Analytics</h3>
              <p className="text-[#111110]/75 leading-relaxed">
                Track page views, link clicks, CTR, top referrers, device breakdowns, and
                daily charts straight from your SQLite database.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#E6E1D8] p-7 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center">
              <GripVertical className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-extrabold">Rich Content Blocks</h3>
            <p className="text-sm text-[#5F5C55] leading-relaxed">
              Drag-and-drop links, featured cover cards, section headers, dividers, text
              notes, live countdown timers, and YouTube/Spotify embeds.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-[#E6E1D8] p-7 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-extrabold">Audience Email Capture</h3>
            <p className="text-sm text-[#5F5C55] leading-relaxed">
              Collect newsletter subscribers right inside your bio link page and export
              your full list to CSV anytime.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-[#E6E1D8] p-7 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-extrabold">Instant QR & SEO Controls</h3>
            <p className="text-sm text-[#5F5C55] leading-relaxed">
              Download high-res QR codes for events & flyers, and customize your page
              title and meta description for social previews.
            </p>
          </div>
        </div>
      </section>

      {/* Live Seeded Examples */}
      <section id="examples" className="py-20 bg-white border-t border-[#E6E1D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5F5C55]">
                Explore live pages
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                See real <span className="underline decoration-[#D4FF3F] decoration-4">linkrr.com/</span> pages in action.
              </h2>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-bold hover:border-[#111110] transition-colors"
            >
              <Palette className="w-4 h-4" />
              Try Demo Studio
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {exampleProfiles.map((p) => (
              <Link
                key={p.username}
                href={`/${p.username}`}
                className="group rounded-3xl p-5 border border-[#E6E1D8] hover:border-[#111110] transition-all hover:-translate-y-1 flex flex-col justify-between gap-5"
                style={{
                  backgroundColor:
                    p.themeConfig.backgroundType === "solid"
                      ? p.themeConfig.backgroundColor
                      : p.themeConfig.gradientColor1,
                  color: p.themeConfig.textColor,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={p.avatarUrl}
                      alt={p.displayName}
                      className="w-13 h-13 rounded-2xl object-cover shrink-0 border-2"
                      style={{ borderColor: p.themeConfig.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-extrabold truncate">
                        <span>{p.displayName}</span>
                        {p.verified && (
                          <BadgeCheck
                            className="w-4 h-4 shrink-0"
                            style={{ color: p.themeConfig.accentColor }}
                          />
                        )}
                      </div>
                      <div
                        className="text-xs font-semibold opacity-75 truncate"
                        style={{ color: p.themeConfig.mutedTextColor }}
                      >
                        linkrr.com/{p.username}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                </div>
                <p
                  className="text-sm leading-relaxed line-clamp-2 opacity-85"
                  style={{ color: p.themeConfig.mutedTextColor }}
                >
                  {p.bio}
                </p>
                <div className="flex items-center justify-between text-xs font-bold opacity-80">
                  <span>{p.linkCount} active links</span>
                  <span
                    className="px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: p.themeConfig.accentColor,
                      color:
                        p.themeConfig.accentColor.toLowerCase() === "#d4ff3f" ||
                        p.themeConfig.accentColor.toLowerCase() === "#ffe45e" ||
                        p.themeConfig.accentColor.toLowerCase() === "#ffe082"
                          ? "#111110"
                          : "#FFFFFF",
                    }}
                  >
                    Visit page
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="rounded-[36px] bg-[#111110] text-white px-7 py-16 sm:px-14 flex flex-col items-center text-center gap-7">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] max-w-2xl leading-tight">
            Ready to put your whole world behind one link?
          </h2>
          <ClaimHandleBar dark buttonLabel="Get started free" />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E1D8] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <LinkrrLogo size="sm" />
          <div className="flex items-center gap-6 text-xs font-semibold text-[#5F5C55]">
            <Link href="/templates" className="hover:text-[#111110]">Templates</Link>
            <Link href="/login" className="hover:text-[#111110]">Log in</Link>
            <Link href="/signup" className="hover:text-[#111110]">Sign up</Link>
            <span>© 2026 linkrr</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
