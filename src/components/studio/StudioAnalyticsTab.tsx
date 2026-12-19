"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Eye,
  Globe,
  Loader2,
  Mail,
  Monitor,
  MousePointerClick,
  Percent,
  Smartphone,
  Tablet,
} from "lucide-react";
import type { AnalyticsSummary } from "@/lib/types";
import { formatCompactNumber, formatReferrer } from "@/lib/utils";

export function StudioAnalyticsTab() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?range=${range}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [range]);

  if (loading && !data) {
    return (
      <div className="py-20 flex items-center justify-center text-[#7A766D] gap-2 text-sm font-semibold">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading analytics...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-16 text-center rounded-3xl bg-white border border-[#E6E1D8] text-sm text-[#5F5C55]">
        Could not load analytics data.
      </div>
    );
  }

  const kpis = [
    {
      label: "Page Views",
      value: formatCompactNumber(data.totals.views),
      icon: <Eye className="w-4 h-4" />,
      highlight: false,
    },
    {
      label: "Link Clicks",
      value: formatCompactNumber(data.totals.clicks),
      icon: <MousePointerClick className="w-4 h-4" />,
      highlight: true,
    },
    {
      label: "Click Rate",
      value: `${data.totals.ctr}%`,
      icon: <Percent className="w-4 h-4" />,
      highlight: false,
    },
    {
      label: "Subscribers",
      value: formatCompactNumber(data.totals.subscribers),
      icon: <Mail className="w-4 h-4" />,
      highlight: false,
    },
  ];

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-sm">Analytics Overview</h3>
          <p className="text-xs text-[#7A766D]">
            Real-time events tracked directly in your database.
          </p>
        </div>
        <div className="flex rounded-xl border border-[#E6E1D8] p-0.5 bg-white">
          {(
            [
              { id: "7d", label: "7D" },
              { id: "30d", label: "30D" },
              { id: "90d", label: "90D" },
              { id: "all", label: "All" },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                range === r.id
                  ? "bg-[#111110] text-[#D4FF3F]"
                  : "text-[#5F5C55] hover:text-[#111110]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-2xl p-4 border ${
              kpi.highlight
                ? "bg-[#111110] text-white border-[#111110]"
                : "bg-white border-[#E6E1D8]"
            }`}
          >
            <div
              className={`flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${
                kpi.highlight ? "text-[#D4FF3F]" : "text-[#7A766D]"
              }`}
            >
              <span>{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className="text-2xl font-extrabold mt-2 tabular-nums">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Time Series Chart */}
      <div className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-sm">Views & Clicks</h4>
          <div className="flex items-center gap-4 text-[11px] font-bold text-[#5F5C55]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111110]" /> Views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16]" /> Clicks
            </span>
          </div>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.timeseries} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#111110" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#111110" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#84CC16" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#84CC16" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#7A766D" }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#7A766D" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111110",
                  border: "none",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                name="Views"
                stroke="#111110"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#viewsGrad)"
              />
              <Area
                type="monotone"
                dataKey="clicks"
                name="Clicks"
                stroke="#84CC16"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#clicksGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Links */}
      <div className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-3.5">
        <h4 className="font-extrabold text-sm">Top Performing Links</h4>
        {data.topLinks.length === 0 ? (
          <p className="text-xs text-[#7A766D]">No link clicks recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {data.topLinks.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold truncate">{item.title}</span>
                  <span className="font-mono font-bold text-[#5F5C55] shrink-0">
                    {item.clicks} ({item.share}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F2EEE6] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#111110]"
                    style={{ width: `${Math.max(4, item.share)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Devices + Referrers */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-3">
          <h4 className="font-extrabold text-sm">Devices</h4>
          {data.devices.length === 0 ? (
            <p className="text-xs text-[#7A766D]">No data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.devices.map((d) => (
                <div key={d.device} className="flex items-center gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-lg bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center">
                    {d.device === "mobile" ? (
                      <Smartphone className="w-3.5 h-3.5" />
                    ) : d.device === "tablet" ? (
                      <Tablet className="w-3.5 h-3.5" />
                    ) : (
                      <Monitor className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <span className="capitalize font-bold flex-1">{d.device}</span>
                  <span className="font-mono text-[#5F5C55]">{d.percent}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-3">
          <h4 className="font-extrabold text-sm">Top Referrers</h4>
          {data.referrers.length === 0 ? (
            <p className="text-xs text-[#7A766D]">No data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.referrers.map((r) => (
                <div key={r.referrer} className="flex items-center gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-lg bg-[#FAF8F4] border border-[#E6E1D8] flex items-center justify-center shrink-0">
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold flex-1 truncate">
                    {formatReferrer(r.referrer)}
                  </span>
                  <span className="font-mono text-[#5F5C55] shrink-0">
                    {r.count} ({r.percent}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
