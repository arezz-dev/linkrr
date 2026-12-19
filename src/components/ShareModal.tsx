"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, QrCode, X } from "lucide-react";

export function ShareModal({
  open,
  onClose,
  username,
  displayName,
  accentColor = "#111110",
}: {
  open: boolean;
  onClose: () => void;
  username: string;
  displayName: string;
  accentColor?: string;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const displayUrl = `linkrr.com/${username}`;
  const liveUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${username}`
      : `/${username}`;

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(liveUrl, {
      width: 420,
      margin: 2,
      color: {
        dark: "#111110",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(""));
  }, [open, liveUrl]);

  if (!open) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const downloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `linkrr-${username}-qr.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white text-[#111110] border border-[#E6E1D8] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFECE6]">
          <div className="flex items-center gap-2 font-bold text-base">
            <QrCode className="w-4 h-4" />
            Share {displayName || username}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#F2EEE6] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close share modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center gap-5">
          <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D8] flex flex-col items-center gap-3">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code for ${displayUrl}`}
                className="w-48 h-48 rounded-xl bg-white p-2 border border-[#EAE6DE]"
              />
            ) : (
              <div className="w-48 h-48 rounded-xl bg-[#EFECE6] animate-pulse" />
            )}
            <span className="text-xs font-semibold tracking-tight text-[#5F5C55]">
              {displayUrl}
            </span>
          </div>

          <div className="w-full flex items-center gap-2 p-1.5 pl-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D8]">
            <span className="flex-1 text-sm font-semibold truncate">
              {displayUrl}
            </span>
            <button
              onClick={copyLink}
              className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              style={{
                backgroundColor: copied ? "#10B981" : "#111110",
                color: copied ? "#FFFFFF" : "#D4FF3F",
              }}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          <div className="w-full grid grid-cols-2 gap-2.5">
            <button
              onClick={downloadQr}
              className="py-2.5 px-4 rounded-xl border border-[#E6E1D8] hover:bg-[#FAF8F4] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save QR
            </button>
            <a
              href={`/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: accentColor === "#FFFFFF" ? "#111110" : accentColor,
                color:
                  accentColor === "#D4FF3F" ||
                  accentColor === "#FFE45E" ||
                  accentColor === "#FFE082" ||
                  accentColor === "#FFFFFF"
                    ? "#111110"
                    : "#FFFFFF",
              }}
            >
              <ExternalLink className="w-4 h-4" />
              Open Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
