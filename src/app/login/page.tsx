"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { LinkrrLogo } from "@/components/LinkrrLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Incorrect email or password.");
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

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      <header className="px-6 h-[72px] flex items-center justify-between max-w-7xl mx-auto w-full">
        <LinkrrLogo size="md" />
        <Link
          href="/signup"
          className="text-sm font-bold text-[#5F5C55] hover:text-[#111110]"
        >
          Need an account? <span className="text-[#111110] underline">Sign up</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#E6E1D8] p-8 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold tracking-[-0.03em]">
              Welcome back
            </h1>
            <p className="text-sm text-[#5F5C55]">
              Sign in to customize your linkrr page and check your analytics.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => performLogin("aria@linkrr.com", "demo1234")}
            className="w-full py-3 px-4 rounded-2xl bg-[#D4FF3F] border-2 border-[#111110] text-[#111110] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[3px_3px_0px_#111110] hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            Try Demo Studio (aria@linkrr.com)
          </button>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#9A958B]">
            <div className="flex-1 h-px bg-[#EAE5DC]" />
            OR
            <div className="flex-1 h-px bg-[#EAE5DC]" />
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-sm font-medium focus:outline-none focus:border-[#111110]"
              />
            </div>

            {error && (
              <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#111110] text-[#D4FF3F] font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Log in to Studio
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-center text-[#7A766D]">
            Demo credentials: <code className="font-semibold">aria@linkrr.com</code> /{" "}
            <code className="font-semibold">demo1234</code>
          </p>
        </div>
      </main>
    </div>
  );
}
