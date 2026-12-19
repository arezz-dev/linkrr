"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, Mail, Search, Trash2 } from "lucide-react";
import type { SubscriberItem } from "@/lib/types";

export function StudioAudienceTab({
  onToast,
}: {
  onToast: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [items, setItems] = useState<SubscriberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/subscribers")
      .then((r) => r.json())
      .then((d) => setItems(d.subscribers || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id: string) => {
    try {
      const res = await fetch(`/api/subscribers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((s) => s.id !== id));
      onToast("Subscriber removed.");
    } catch {
      onToast("Failed to remove subscriber.", "err");
    }
  };

  const filtered = items.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return s.email.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-sm">Audience ({items.length})</h3>
          <p className="text-xs text-[#7A766D]">
            Emails collected from your Email Form blocks.
          </p>
        </div>
        <a
          href="/api/subscribers?format=csv"
          className="px-4 py-2 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold inline-flex items-center gap-1.5 hover:opacity-90"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </a>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#7A766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subscribers..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E6E1D8] text-sm focus:outline-none focus:border-[#111110]"
        />
      </div>

      {loading ? (
        <div className="py-16 flex justify-center text-[#7A766D]">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#D6D0C5] py-14 text-center space-y-2">
          <Mail className="w-6 h-6 mx-auto text-[#7A766D]" />
          <p className="font-bold text-sm">No subscribers yet</p>
          <p className="text-xs text-[#7A766D]">
            Add an &ldquo;Email Form&rdquo; block on the Links tab to grow your list.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#E6E1D8] overflow-hidden divide-y divide-[#F0ECE4]">
          {filtered.map((s) => (
            <div key={s.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{s.email}</div>
                <div className="text-[11px] text-[#7A766D]">
                  {s.name ? `${s.name} · ` : ""}
                  {new Date(s.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(s.id)}
                className="p-2 rounded-lg text-[#7A766D] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label="Delete subscriber"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
