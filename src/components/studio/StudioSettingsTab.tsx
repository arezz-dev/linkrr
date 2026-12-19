"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  Loader2,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import type { LinkItem, Profile, SocialIconItem } from "@/lib/types";
import { normalizeUsername } from "@/lib/utils";

export function StudioSettingsTab({
  userEmail,
  profile,
  links,
  socialIcons,
  onUpdateProfile,
  onToast,
}: {
  userEmail: string;
  profile: Profile;
  links: LinkItem[];
  socialIcons: SocialIconItem[];
  onUpdateProfile: (patch: Partial<Profile>) => void;
  onToast: (msg: string, tone?: "ok" | "err") => void;
}) {
  const router = useRouter();
  const [nextHandle, setNextHandle] = useState(profile.username);
  const [handleStatus, setHandleStatus] = useState<"same" | "checking" | "available" | "taken">("same");
  const [handleMsg, setHandleMsg] = useState("");
  const [savingHandle, setSavingHandle] = useState(false);

  const [email, setEmail] = useState(userEmail);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingAcct, setSavingAcct] = useState(false);

  useEffect(() => {
    setNextHandle(profile.username);
  }, [profile.username]);

  useEffect(() => {
    const clean = normalizeUsername(nextHandle);
    if (!clean || clean === profile.username.toLowerCase()) {
      setHandleStatus("same");
      setHandleMsg("");
      return;
    }
    setHandleStatus("checking");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/username/check?username=${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (data.available) {
          setHandleStatus("available");
          setHandleMsg(`linkrr.com/${data.username} is available!`);
        } else {
          setHandleStatus("taken");
          setHandleMsg(data.reason || "Taken.");
        }
      } catch {
        setHandleStatus("same");
      }
    }, 260);
    return () => clearTimeout(t);
  }, [nextHandle, profile.username]);

  const saveHandle = async () => {
    const clean = normalizeUsername(nextHandle);
    if (clean === profile.username) return;
    setSavingHandle(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Could not update URL.", "err");
      } else {
        onUpdateProfile({ username: data.profile.username });
        onToast(`Updated to linkrr.com/${data.profile.username}!`);
      }
    } finally {
      setSavingHandle(false);
    }
  };

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAcct(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "Failed to update account.", "err");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        onToast("Account settings saved!");
      }
    } finally {
      setSavingAcct(false);
    }
  };

  const exportJson = () => {
    const payload = { profile, links, socialIcons, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linkrr-${profile.username}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    const ok = window.confirm(
      `Permanently delete linkrr.com/${profile.username} and all its links and analytics? This cannot be undone.`
    );
    if (!ok) return;
    const res = await fetch("/api/auth/account", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      onToast("Could not delete account.", "err");
    }
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Custom URL */}
      <section className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-3">
        <div>
          <h3 className="font-extrabold text-sm">Custom URL</h3>
          <p className="text-xs text-[#7A766D]">
            Claim a new address for your bio link page.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex items-center px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] focus-within:border-[#111110]">
            <span className="text-xs font-bold text-[#7A766D] select-none">
              linkrr.com/
            </span>
            <input
              type="text"
              value={nextHandle}
              onChange={(e) => setNextHandle(normalizeUsername(e.target.value))}
              className="flex-1 min-w-0 bg-transparent text-xs font-extrabold focus:outline-none"
            />
            {handleStatus === "checking" && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7A766D]" />}
            {handleStatus === "available" && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            {handleStatus === "taken" && <XCircle className="w-4 h-4 text-red-500" />}
          </div>
          <button
            type="button"
            disabled={handleStatus !== "available" || savingHandle}
            onClick={saveHandle}
            className="px-4 py-2.5 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            {savingHandle ? "Saving..." : "Update URL"}
          </button>
        </div>
        {handleMsg && (
          <p
            className={`text-xs font-semibold ${
              handleStatus === "available" ? "text-emerald-700" : "text-red-500"
            }`}
          >
            {handleMsg}
          </p>
        )}
      </section>

      {/* SEO */}
      <section className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-4">
        <div>
          <h3 className="font-extrabold text-sm">SEO & Social Preview</h3>
          <p className="text-xs text-[#7A766D]">
            Control how your page appears on Google, iMessage, and X.
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Meta Title
            </label>
            <input
              type="text"
              value={profile.seoTitle}
              onChange={(e) => onUpdateProfile({ seoTitle: e.target.value })}
              placeholder={`${profile.displayName} | linkrr`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-semibold focus:outline-none focus:border-[#111110]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A766D]">
              Meta Description
            </label>
            <textarea
              rows={2}
              value={profile.seoDescription}
              onChange={(e) => onUpdateProfile({ seoDescription: e.target.value })}
              placeholder={profile.bio}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs resize-none focus:outline-none focus:border-[#111110]"
            />
          </div>
        </div>

        {/* Live Search Snippet Preview */}
        <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#ECE8E0] space-y-1">
          <div className="text-[11px] text-[#5F5C55]">
            https://linkrr.com/{profile.username}
          </div>
          <div className="text-sm font-bold text-[#1A0DAB] truncate">
            {profile.seoTitle || `${profile.displayName || profile.username} | linkrr`}
          </div>
          <div className="text-xs text-[#4D5156] line-clamp-2">
            {profile.seoDescription ||
              profile.bio ||
              `Explore all of ${profile.displayName}'s links on linkrr.`}
          </div>
        </div>
      </section>

      {/* Account Credentials */}
      <form
        onSubmit={saveAccount}
        className="rounded-3xl bg-white border border-[#E6E1D8] p-5 space-y-3"
      >
        <h3 className="font-extrabold text-sm">Account & Password</h3>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs font-semibold"
        />
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password (to change)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E6E1D8] text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={savingAcct}
          className="px-4 py-2 rounded-xl bg-[#111110] text-[#D4FF3F] text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          {savingAcct ? "Saving..." : "Save account changes"}
        </button>
      </form>

      {/* Backup & Danger Zone */}
      <div className="grid sm:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-white border border-[#E6E1D8] p-5 flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm">Export Backup</h3>
            <p className="text-xs text-[#7A766D] mt-0.5">
              Download your full profile, links, and theme config as JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={exportJson}
            className="w-full py-2.5 rounded-xl border border-[#E6E1D8] hover:border-[#111110] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download JSON
          </button>
        </section>

        <section className="rounded-3xl bg-red-50/70 border border-red-200 p-5 flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm text-red-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Danger Zone
            </h3>
            <p className="text-xs text-red-700/80 mt-0.5">
              Permanently delete your account, links, and analytics.
            </p>
          </div>
          <button
            type="button"
            onClick={deleteAccount}
            className="w-full py-2.5 rounded-xl bg-red-600 text-white text-xs font-extrabold hover:bg-red-700 cursor-pointer"
          >
            Delete account
          </button>
        </section>
      </div>
    </div>
  );
}
