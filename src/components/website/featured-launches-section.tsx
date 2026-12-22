"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Wallet,
  Layers,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Pause,
  Play,
  Heart,
  Share2,
  Check,
  FileDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type FeaturedLaunch = {
  id: string;
  slug?: string;
  name: string;
  builder?: string | null;
  location: string;
  city: string;
  priceFrom?: number | null;
  priceTo?: number | null;
  bhk?: string | null;
  possession?: string | null;
  offer?: string | null;
  image?: string | null;
};

const AUTO_SLIDE_MS = 4500;

function formatCompactPrice(amount: number) {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${Number.isInteger(cr) ? cr.toFixed(0) : cr.toFixed(1)} Cr`;
  }
  const lac = amount / 100000;
  return `₹${Number.isInteger(lac) ? lac.toFixed(0) : lac.toFixed(1)} L`;
}

function formatLaunchPrice(from?: number | null, to?: number | null) {
  if (!from) return "On Request";
  if (to && to > from) return `${formatCompactPrice(from)} – ${formatCompactPrice(to)}`;
  return `${formatCompactPrice(from)}+`;
}

function slugFromName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getBuilderInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "TR";
}

function FeaturedCard({
  launch,
  slideNumber,
  total,
}: {
  launch: FeaturedLaunch & { builder: string; offer: string; slug: string };
  slideNumber: number;
  total: number;
}) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const builder = launch.builder ?? launch.name.split(" ")[0];
  const href = `/launches/${launch.slug}`;
  const initials = getBuilderInitials(builder);
  const priceDisplay = formatLaunchPrice(launch.priceFrom, launch.priceTo);
  const bhkDisplay = launch.bhk
    ? launch.bhk.replace(/Apartments|Residences/gi, "").trim()
    : "2, 3 BHK Homes";
  const possessionDisplay = launch.possession || "Jun 2027";

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}${href}` : href;
    try {
      if (navigator.share) {
        await navigator.share({ title: launch.name, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_64px_-20px_rgba(15,23,42,0.12)] transition-all duration-300 lg:min-h-[500px] lg:flex-row">
      {/* Left Details Panel */}
      <div className="order-2 flex w-full flex-col justify-between bg-white p-6 sm:p-8 lg:order-1 lg:w-[44%] lg:p-9">
        <div className="min-w-0">
          {/* Builder Monogram + RERA Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f1efff] text-xs font-extrabold tracking-wide text-[#5b45ff]">
                {initials}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0f172a]">{builder}</p>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#5b45ff]">
                  Spotlight #{String(slideNumber).padStart(2, "0")} of {String(total).padStart(2, "0")}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> RERA Verified
            </span>
          </div>

          {/* Title & Location */}
          <Link href={href} className="mt-6 block group/title">
            <h3 className="line-clamp-2 text-2xl font-extrabold leading-[1.15] tracking-tight text-[#0f172a] transition-colors group-hover/title:text-[#5b45ff] sm:text-[1.9rem]">
              {launch.name}
            </h3>
          </Link>

          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-500">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="line-clamp-1">
              {launch.location}, {launch.city}
            </span>
          </p>

          {/* 3 Spec Boxes */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-[#e3e5ff] bg-white p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3f1ff] text-[#5b45ff]">
                <Wallet className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Starting
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-[#0f172a] tabular-nums sm:text-[13px]">
                {priceDisplay}
              </p>
            </div>

            <div className="rounded-2xl border border-[#ebe7ff] bg-[#fcfbff] p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3efff] text-[#7c3aed]">
                <Layers className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Layout
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-[#0f172a] sm:text-[13px]">
                {bhkDisplay}
              </p>
            </div>

            <div className="rounded-2xl border border-[#dcf3e7] bg-[#f7fdf9] p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-600">
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Possession
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-[#0f172a] sm:text-[13px]">
                {possessionDisplay}
              </p>
            </div>
          </div>

          {/* Exclusive Launch Benefit */}
          {launch.offer && (
            <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-[#e7e4ff] bg-[#f8f7ff] p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6344ff] to-[#4f46e5] text-white shadow-sm shadow-[#5b45ff]/25">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#5b45ff]">
                  Exclusive Launch Benefit
                </p>
                <p className="mt-0.5 truncate text-xs font-bold text-[#0f172a] sm:text-[13px]">
                  {launch.offer}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom CTA Buttons */}
        <div className="mt-6 flex items-center gap-3">
          <Link
            href={href}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-5 text-xs font-extrabold text-[#151236] shadow-md shadow-[#FACC15]/30 transition-all hover:brightness-105 sm:text-sm"
          >
            Explore Launch &amp; Floor Plans
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href={`${href}#floor-plans`}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#0f172a] transition-all hover:border-[#5b45ff]/40 hover:bg-[#f8f7ff] sm:px-5 sm:text-sm"
          >
            <FileDown className="h-4 w-4 text-slate-600" />
            Brochure
          </Link>
        </div>
      </div>

      {/* Right Architectural Photography Panel */}
      <div className="relative order-1 h-[260px] w-full shrink-0 overflow-hidden sm:h-[330px] lg:order-2 lg:h-auto lg:flex-1">
        <Link href={href} className="block h-full w-full" aria-label={`Explore ${launch.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={launch.image || ""}
            alt={launch.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070a14]/90 via-[#070a14]/25 to-transparent" />

          {/* Bottom Signature Caption + Price Pill */}
          <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-3 sm:inset-x-7 sm:bottom-7">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-400">
                {launch.city} Signature
              </p>
              <p className="mt-1 truncate text-xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">
                {launch.name}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-white/20 bg-[#0f172a]/75 px-4 py-2 text-xs font-bold text-white backdrop-blur-md tabular-nums sm:text-sm">
              {priceDisplay}
            </span>
          </div>
        </Link>

        {/* Top-left Pills */}
        <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 sm:left-6 sm:top-6">
          <span className="rounded-full bg-[#5b45ff] px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-white shadow-md">
            Featured Launch
          </span>
          <span className="rounded-full border border-white/15 bg-[#0f172a]/70 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
            Zero Brokerage
          </span>
        </div>

        {/* Top-right Action Circles */}
        <div className="absolute right-5 top-5 z-10 flex items-center gap-2 sm:right-6 sm:top-6">
          <button
            type="button"
            onClick={() => setSaved((s) => !s)}
            aria-label={saved ? `Remove ${launch.name} from saved` : `Save ${launch.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0f172a]/55 text-white backdrop-blur-md transition hover:bg-[#0f172a]/80"
          >
            <Heart className={cn("h-4 w-4", saved && "fill-rose-500 text-rose-500")} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${launch.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0f172a]/55 text-white backdrop-blur-md transition hover:bg-[#0f172a]/80"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

type FeaturedLaunchesSectionProps = {
  launches: FeaturedLaunch[];
  header?: ReactNode;
};

export function FeaturedLaunchesSection({ launches, header }: FeaturedLaunchesSectionProps) {
  const [[idx, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const touchStartX = useRef<number | null>(null);

  const items = launches.slice(0, 4).map((l) => ({
    id: l.id,
    slug: l.slug ?? slugFromName(l.name),
    name: l.name,
    builder: l.builder || "Triyards Partner",
    location: l.location,
    city: l.city,
    priceFrom: l.priceFrom ?? null,
    priceTo: l.priceTo ?? null,
    bhk: l.bhk ?? null,
    possession: l.possession ?? null,
    offer: l.offer ?? "",
    image: l.image ?? null,
  }));

  const total = items.length;
  const safeIdx = total > 0 ? idx % total : 0;
  const current = items[safeIdx];

  const go = (dir: -1 | 1) => {
    if (total === 0) return;
    setSlideState(([prev]) => [(prev + dir + total) % total, dir]);
  };

  const selectIndex = (nextIdx: number) => {
    if (nextIdx === safeIdx || total === 0) return;
    setSlideState([nextIdx, nextIdx > safeIdx ? 1 : -1]);
  };

  useEffect(() => {
    if (!isPlaying || isHovered || total <= 1) return;
    const interval = setInterval(() => {
      setSlideState(([prev]) => [(prev + 1) % total, 1]);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(interval);
  }, [isHovered, isPlaying, total]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 48) go(diff > 0 ? 1 : -1);
    touchStartX.current = null;
  };

  return (
    <section className="relative overflow-hidden border-y border-[#e7e5f8] bg-[#f8f9fd] py-12 sm:py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_12%_12%,rgba(91,69,255,0.06),transparent_60%),radial-gradient(ellipse_55%_45%_at_88%_88%,rgba(124,58,237,0.05),transparent_55%)]" />

      <div className="relative w-full px-4 sm:px-6 lg:px-12">
        {header}

        {!current ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[#d9d2ff] bg-white p-10 text-center">
            <p className="text-sm font-bold text-[#151236]">No featured spotlight launches in database yet.</p>
            <p className="mt-1 text-xs text-[#5f5d7a]">
              Mark a launch as Featured in CRM or run <code className="rounded bg-[#f3f1ff] px-1.5 py-0.5 font-semibold text-[#5b45ff]">npm run db:seed</code>.
            </p>
          </div>
        ) : (
        <div
          className="relative mt-5 sm:mt-7"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Floating White Circular Left / Right Controls */}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous launch"
            className="absolute left-3 top-[41%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 shadow-[0_10px_28px_rgba(15,23,42,0.12)] transition hover:scale-105 hover:text-[#5b45ff] md:flex lg:-left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next launch"
            className="absolute right-3 top-[41%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 shadow-[0_10px_28px_rgba(15,23,42,0.12)] transition hover:scale-105 hover:text-[#5b45ff] md:flex lg:-right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Animated Directional Spotlight Slide */}
          <div className="touch-pan-y" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: direction * 56 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 56 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <FeaturedCard launch={current} slideNumber={safeIdx + 1} total={total} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom 4-Thumbnail Switcher Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {items.map((item, i) => {
              const active = i === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectIndex(i)}
                  className={cn(
                    "group relative flex items-center gap-3.5 overflow-hidden rounded-2xl bg-white p-3 text-left transition-all",
                    active
                      ? "border-2 border-[#5b45ff] shadow-[0_10px_28px_rgba(91,69,255,0.14)]"
                      : "border border-slate-200/90 hover:border-[#5b45ff]/40"
                  )}
                >
                  {/* Animated bottom progress bar for active auto-slide */}
                  {active && isPlaying && !isHovered && total > 1 && (
                    <motion.div
                      key={`prog-${safeIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTO_SLIDE_MS / 1000, ease: "linear" }}
                      style={{ transformOrigin: "0% 50%" }}
                      className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#5b45ff] to-[#7c3aed]"
                    />
                  )}

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image || ""}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider",
                        active ? "text-[#5b45ff]" : "text-slate-400"
                      )}
                    >
                      0{i + 1} · {item.city}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-[#0f172a] sm:text-sm">
                      {item.name}
                    </p>
                    <p className="truncate text-[11px] font-medium text-slate-500 tabular-nums">
                      {formatLaunchPrice(item.priceFrom, item.priceTo)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Minimal Auto-Slide Controls Bar */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-xs transition hover:border-[#5b45ff]/50 hover:text-[#5b45ff]"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isPlaying ? "Auto-Sliding" : "Paused"}
            </button>

            <div className="flex items-center gap-2">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectIndex(i)}
                  aria-label={`Go to launch ${i + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === safeIdx ? "w-7 bg-[#5b45ff]" : "w-2 bg-slate-300 hover:bg-[#5b45ff]/50"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 md:hidden">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous launch"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next launch"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
