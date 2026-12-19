"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { LinkrrLogo } from "@/components/LinkrrLogo";
import { TEMPLATES } from "@/lib/templates";
import { normalizeUsername } from "@/lib/utils";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [username, setUsername] = useState(
    normalizeUsername(params.get("handle") || "")
  );
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [templateId, setTemplateId] = useState(
    TEMPLATES.some((t) => t.id === params.get("template"))
      ? (params.get("template") as string)
      : "chalk-minimal"
  );
  const [uStatus, setUStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [uMsg, setUMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = normalizeUsername(username);
    if (!clean) {
      setUStatus("idle");
      setUMsg("");
      return;
    }
    if (clean.length < 3) {
      setUStatus("taken");
      setUMsg("Must be at least 3 characters.");
      return;
    }
    setUStatus("checking");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/username/check?username=${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (data.available) {
          setUStatus("available");
          setUMsg(`linkrr.com/${data.username} is available!`);
        } else {
          setUStatus("taken");
          setUMsg(data.reason || "Already taken.");
        }
      } catch {
        setUStatus("idle");
      }
    }, 250);
    return () => clearTimeout(t);
  }, [username]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const clean = normalizeUsername(username);
    if (!clean || clean.length < 3) {
      setError("Choose a custom URL with at least 3 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: clean,
          displayName: displayName.trim() || undefined,
          email: email.trim(),
          password,
          templateId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create account.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E6E1D8] p-8 shadow-sm space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-extrabold tracking-[-0.03em]">
          Claim your linkrr
        </h1>
        <p className="text-sm text-[#5F5C55]">
          Create your custom URL and start designing in seconds.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {/* Custom Handle */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-[#5F5C55]">
            Your custom URL
          </label>
          <div className="flex items-center px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] focus-within:border-[#111110]">
            <span className="font-bold text-sm text-[#7A766D] select-none shrink-0">
              linkrr.com/
            </span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(normalizeUsername(e.target.value))}
              placeholder="your_name"
              className="flex-1 min-w-0 bg-transparent text-sm font-extrabold focus:outline-none"
            />
            {uStatus === "checking" && <Loader2 className="w-4 h-4 animate-spin text-[#7A766D]" />}
            {uStatus === "available" && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            {uStatus === "taken" && <XCircle className="w-4 h-4 text-red-500" />}
          </div>
          {uMsg && (
            <p
              className={`text-xs font-semibold ${
                uStatus === "available" ? "text-emerald-700" : "text-red-500"
              }`}
            >
              {uMsg}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-[#5F5C55]">
            Display name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-medium focus:outline-none focus:border-[#111110]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#5F5C55]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-medium focus:outline-none focus:border-[#111110]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#5F5C55]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-medium focus:outline-none focus:border-[#111110]"
            />
          </div>
        </div>

        {/* Starting Template */}
        <div className="space-y-2 pt-1">
          <label className="text-xs font-bold uppercase tracking-wider text-[#5F5C55]">
            Starting template (change anytime)
          </label>
          <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
            {TEMPLATES.slice(0, 9).map((tpl) => {
              const active = tpl.id === templateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#111110] bg-[#FAF8F4]"
                      : "border-[#E6E1D8] hover:border-[#BDB6AA]"
                  }`}
                >
                  <div
                    className="h-8 rounded-lg mb-1.5 border border-black/10"
                    style={{
                      background:
                        tpl.themeConfig.backgroundType === "solid"
                          ? tpl.themeConfig.backgroundColor
                          : `linear-gradient(135deg, ${tpl.themeConfig.gradientColor1}, ${tpl.themeConfig.gradientColor2}, ${tpl.themeConfig.gradientColor3})`,
                    }}
                  />
                  <div className="text-[11px] font-bold truncate">{tpl.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || uStatus === "taken"}
          className="w-full py-3.5 rounded-xl bg-[#111110] text-[#D4FF3F] font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Create my linkrr
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      <header className="px-6 h-[72px] flex items-center justify-between max-w-7xl mx-auto w-full">
        <LinkrrLogo size="md" />
        <Link
          href="/login"
          className="text-sm font-bold text-[#5F5C55] hover:text-[#111110]"
        >
          Already have one? <span className="text-[#111110] underline">Log in</span>
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-5 py-8">
        <Suspense fallback={<div className="w-full max-w-lg h-96 rounded-3xl bg-white border border-[#E6E1D8] animate-pulse" />}>
          <SignupForm />
        </Suspense>
      </main>
    </div>
  );
}
