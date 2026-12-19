"use client";

import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import type { Profile, TemplateDefinition } from "@/lib/types";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/templates";
import { TemplateMiniPreview } from "@/components/TemplateMiniPreview";

export function StudioTemplatesTab({
  profile,
  onApplyTemplate,
}: {
  profile: Profile;
  onApplyTemplate: (template: TemplateDefinition) => void;
}) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-sm">Template Gallery</h3>
          <p className="text-xs text-[#7A766D]">
            One click applies the full aesthetic. Fine-tune anything in Design.
          </p>
        </div>
        <div className="relative w-full sm:w-52">
          <Search className="w-3.5 h-3.5 text-[#7A766D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#E6E1D8] text-xs font-medium focus:outline-none focus:border-[#111110]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TEMPLATE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
              category === cat
                ? "bg-[#111110] text-[#D4FF3F] border-[#111110]"
                : "bg-white text-[#5F5C55] border-[#E6E1D8] hover:border-[#111110]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((tpl) => {
          const isCurrent = profile.themeId === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`group rounded-3xl overflow-hidden border-2 bg-white transition-all flex flex-col ${
                isCurrent
                  ? "border-[#111110] shadow-md"
                  : "border-[#E6E1D8] hover:border-[#111110]"
              }`}
            >
              <div className="relative h-[220px] border-b border-[#E6E1D8] overflow-hidden">
                <TemplateMiniPreview template={tpl} />
                {isCurrent && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#111110] text-[#D4FF3F] text-[10px] font-extrabold flex items-center gap-1 shadow">
                    <Check className="w-3 h-3" />
                    Active
                  </span>
                )}
              </div>
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-extrabold text-sm truncate">{tpl.name}</h4>
                  <p className="text-[11px] text-[#7A766D] truncate">
                    {tpl.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 transition-colors ${
                    isCurrent
                      ? "bg-[#FAF8F4] text-[#111110] border border-[#E6E1D8]"
                      : "bg-[#111110] text-[#D4FF3F] hover:opacity-90"
                  }`}
                >
                  {isCurrent ? "Re-apply" : "Apply"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
