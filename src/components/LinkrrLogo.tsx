import Link from "next/link";
import { cn } from "@/lib/utils";

export function LinkrrLogo({
  className,
  size = "md",
  href = "/",
  dark = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  href?: string | null;
  dark?: boolean;
}) {
  const sizes = {
    sm: { box: "w-7 h-7 rounded-lg", text: "text-lg" },
    md: { box: "w-8 h-8 rounded-xl", text: "text-xl" },
    lg: { box: "w-10 h-10 rounded-xl", text: "text-2xl" },
  }[size];

  const inner = (
    <span className={cn("inline-flex items-center gap-2 select-none group", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center transition-transform group-hover:-rotate-6",
          dark ? "bg-[#D4FF3F] text-[#111110]" : "bg-[#111110] text-[#D4FF3F]",
          sizes.box
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </span>
      <span
        className={cn(
          "font-extrabold tracking-[-0.045em] leading-none",
          dark ? "text-white" : "text-[#111110]",
          sizes.text
        )}
      >
        link
        <span className="relative inline-block">
          r
          <span
            className={cn(
              "inline-block",
              dark ? "text-[#D4FF3F]" : "text-[#111110]"
            )}
          >
            r
          </span>
        </span>
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus:outline-none">
      {inner}
    </Link>
  );
}
