"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { LinkrrLogo } from "@/components/LinkrrLogo";
import { TemplateMiniPreview } from "@/components/TemplateMiniPreview";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/templates";

export default function TemplatesPage() {
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#111110]">
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/85 backdrop-blur-md border-b border-[#E6E1D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <LinkrrLogo size="md" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#EFEBE2] transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-sm font-extrabold hover:opacity-90 transition-opacity"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-14 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#5F5C55]">
              <Sparkles className="w-3.5 h-3.5" />
              Template Library
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.03em]">
              Designer templates built to remix.
            </h1>
            <p className="text-base text-[#5F5C55]">
              Pick any starting aesthetic — you can tweak every single color, gradient,
              font, button style, pattern, and CSS rule inside linkrr Studio.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#7A766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search styles, moods..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E6E1D8] text-sm font-medium focus:outline-none focus:border-[#111110]"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                category === cat
                  ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                  : "bg-white text-[#5F5C55] border-[#E6E1D8] hover:border-[#111110]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-white border border-[#E6E1D8]">
            <p className="font-bold text-lg">No templates match &ldquo;{query}&rdquo;</p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="mt-4 px-5 py-2 rounded-xl bg-[#111110] text-[#D4FF3F] text-sm font-bold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-3xl bg-white border border-[#E6E1D8] overflow-hidden flex flex-col hover:border-[#111110] transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-[300px] border-b border-[#E6E1D8] overflow-hidden">
                  <TemplateMiniPreview template={tpl} />
                  <Link
                    href={`/signup?template=${tpl.id}`}
                    className="absolute inset-x-4 bottom-4 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold flex items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-lg"
                  >
                    Use this template
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-extrabold text-sm">{tpl.name}</h2>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E6E1D8] text-[#5F5C55]">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#5F5C55] leading-relaxed">
                    {tpl.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
