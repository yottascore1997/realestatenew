"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

function Wordmark({
  theme,
  size = "md",
  showRealty = false,
  showTagline = false,
  className,
}: {
  theme: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showRealty?: boolean;
  showTagline?: boolean;
  className?: string;
}) {
  const onDark = theme === "light";

  const titleSize = {
    sm: "text-[17px]",
    md: "text-[20px] sm:text-[22px]",
    lg: "text-[22px] sm:text-[24px]",
  }[size];

  return (
    <div className={cn("flex flex-col justify-center leading-none", className)}>
      <p
        className={cn(
          "font-sans font-extrabold tracking-tight leading-none",
          titleSize
        )}
      >
        <span className={onDark ? "text-white" : "text-[#151236]"}>Tri</span>
        <span
          className={cn(
            "bg-gradient-to-r bg-clip-text text-transparent",
            onDark
              ? "from-[#d8ccff] via-[#a998ff] to-[#818cf8]"
              : "from-[#5b45ff] via-[#6d4aff] to-[#4338ca]"
          )}
        >
          yards
        </span>
      </p>

      {showRealty && (
        <div className={cn("flex items-center gap-1.5", showTagline ? "mt-1.5 gap-2" : "mt-1")}>
          <span
            className={cn(
              "h-px",
              showTagline ? "w-5" : "w-3.5",
              onDark ? "bg-white/25" : "bg-[#c7beff]"
            )}
          />
          <span
            className={cn(
              "font-sans text-[9.5px] font-bold uppercase tracking-[0.26em]",
              onDark ? "text-[#c7bcff]" : "text-[#5f5d7a]"
            )}
          >
            Realty
          </span>
          <span
            className={cn(
              "h-px",
              showTagline ? "w-5" : "w-3.5",
              onDark ? "bg-white/25" : "bg-[#c7beff]"
            )}
          />
        </div>
      )}

      {showTagline && (
        <p
          className={cn(
            "mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em]",
            onDark ? "text-white/45" : "text-slate-400"
          )}
        >
          Trust · Transparency · Triumph
        </p>
      )}
    </div>
  );
}

function FullEmblem({ size = 44, theme = "dark" }: { size?: number; theme?: "dark" | "light" }) {
  const uid = useId().replace(/:/g, "");
  const bg = `bg-${uid}`;
  const accent = `ac-${uid}`;
  const rim = `rm-${uid}`;
  const onDark = theme === "light";

  return (
    <svg
      viewBox="0 0 56 56"
      width={size}
      height={size}
      className="shrink-0 drop-shadow-[0_6px_14px_rgba(91,69,255,0.22)]"
      aria-hidden
    >
      <defs>
        <linearGradient id={bg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={onDark ? "#231a63" : "#151236"} />
          <stop offset="55%" stopColor="#261c6e" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id={accent} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#dcd4ff" />
          <stop offset="100%" stopColor="#9b87ff" />
        </linearGradient>
        <linearGradient id={rim} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a998ff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#5b45ff" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* Rounded Architectural Badge */}
      <rect x="2" y="2" width="52" height="52" rx="15" fill={`url(#${bg})`} />
      <rect
        x="2.75"
        y="2.75"
        width="50.5"
        height="50.5"
        rx="14.25"
        fill="none"
        stroke={`url(#${rim})`}
        strokeWidth="1.25"
      />

      {/* Three Rising Architectural Towers ("Tri-yards") */}
      {/* Left Wing Tower */}
      <path d="M12 40V25l6-3.5V40h-6z" fill="#c7bcff" opacity="0.88" />
      {/* Center Flagship Spire */}
      <path d="M21.5 40V15.5L28 11l6.5 4.5V40h-13z" fill={`url(#${accent})`} />
      {/* Center Glass Spine Highlight */}
      <path d="M28 11.2v28.6" stroke="#4338ca" strokeOpacity="0.35" strokeWidth="1.2" />
      {/* Right Wing Tower */}
      <path d="M38 40V21.5l6 3.5V40h-6z" fill="#a998ff" opacity="0.92" />

      {/* Subtle Architectural Horizon Curve */}
      <path
        d="M11 43.5 Q28 39.5 45 43.5"
        fill="none"
        stroke="#c7bcff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}

export type TriyardsLogoProps = {
  className?: string;
  theme?: "dark" | "light";
  variant?: "compact" | "full";
  height?: number;
  showTagline?: boolean;
};

export function TriyardsLogoSvg({
  className,
  theme = "dark",
  variant = "compact",
  height = 46,
  showTagline,
}: TriyardsLogoProps) {
  const full = variant === "full";
  const markSize = Math.round(height * 0.88);
  const tagline = showTagline ?? full;

  return (
    <div className={cn("flex items-center", full ? "gap-3" : "gap-2.5", className)}>
      <FullEmblem size={markSize} theme={theme} />
      <Wordmark
        theme={theme}
        size={full ? "lg" : "md"}
        showRealty
        showTagline={tagline}
      />
    </div>
  );
}
