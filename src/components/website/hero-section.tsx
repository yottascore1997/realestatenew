"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  MapPin,
  Building2,
  Play,
  Rocket,
  X,
  Award,
  Home,
  Store,
  Wallet,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { HeroSearchData } from "@/lib/website/get-hero-data";
import { HERO_BUDGET_OPTIONS } from "@/lib/website/get-hero-data";

export const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4";

const SEARCH_TABS = [
  { key: "buy", label: "Buy", icon: Home, href: "/properties" },
  { key: "projects", label: "New Projects", icon: Rocket, href: "/projects" },
  { key: "commercial", label: "Commercial", icon: Store, href: "/properties" },
] as const;

const AVATARS = [
  "https://i.pravatar.cc/64?img=12",
  "https://i.pravatar.cc/64?img=33",
  "https://i.pravatar.cc/64?img=47",
];

interface HeroSlide {
  id: string;
  num: string;
  badge: string;
  headlineTop: string;
  accentWord: string;
  subtitle: string;
  image: string;
  href: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "villa",
    num: "01",
    badge: "Dream · Search · Own",
    headlineTop: "Discover Spaces That Feel Like",
    accentWord: "Home",
    subtitle: "Handpicked RERA-verified residences across top Indian skylines with zero brokerage.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=90",
    href: "/projects",
  },
  {
    id: "skyline",
    num: "02",
    badge: "Skyline Collection",
    headlineTop: "Elevate Life Above the",
    accentWord: "Horizon",
    subtitle: "Direct developer pricing on flagship sea-facing and garden towers in Mumbai & Pune.",
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2400&q=90",
    href: "/launches",
  },
  {
    id: "interior",
    num: "03",
    badge: "Curated Interiors",
    headlineTop: "Living Crafted in Natural",
    accentWord: "Light",
    subtitle: "Double-height suites, private decks, and bespoke sanctuaries ready for your family.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2400&q=90",
    href: "/properties",
  },
  {
    id: "resort",
    num: "04",
    badge: "Resort Enclaves",
    headlineTop: "Spaces Built for Modern",
    accentWord: "Serenity",
    subtitle: "Explore low-density gated communities, clubhouses, and infinity pool decks.",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2400&q=90",
    href: "/launches",
  },
];

const SLIDE_MS = 8500;

type HeroSectionProps = {
  heroData: HeroSearchData;
  onBookVisit?: () => void;
};

export function HeroSection({ heroData, onBookVisit }: HeroSectionProps) {
  const router = useRouter();
  const [[slideIdx, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);

  const [activeTab, setActiveTab] = useState("buy");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [budget, setBudget] = useState("");
  const [videoOpen, setVideoOpen] = useState(false);

  const { cities, propertyTypes } = heroData;
  const activeSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0];

  useEffect(() => {
    if (isPaused || videoOpen) return;
    const id = window.setInterval(() => {
      setSlideState(([prev]) => [(prev + 1) % HERO_SLIDES.length, 1]);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [isPaused, videoOpen]);

  const goSlide = (dir: -1 | 1) => {
    setSlideState(([prev]) => [(prev + dir + HERO_SLIDES.length) % HERO_SLIDES.length, dir]);
  };

  const selectSlide = (nextIdx: number) => {
    if (nextIdx === slideIdx) return;
    setSlideState([nextIdx, nextIdx > slideIdx ? 1 : -1]);
  };

  const handleSearch = () => {
    const tab = SEARCH_TABS.find((t) => t.key === activeTab);
    const params = new URLSearchParams();
    if (location) params.set("search", location);
    if (propertyType) params.set("type", propertyType);
    if (budget) params.set("budget", budget);

    if (activeTab === "commercial") {
      params.set("status", "FOR_SALE");
      if (!propertyType) params.set("type", "COMMERCIAL");
    } else if (activeTab === "buy") {
      params.set("status", "FOR_SALE");
    }

    const qs = params.toString();
    router.push(`${tab?.href ?? "/properties"}${qs ? `?${qs}` : ""}`);
  };

  return (
    <section
      className="bg-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* FULL-BLEED OPEN ARCHITECTURAL HERO SLIDER */}
      <div className="relative w-full overflow-hidden bg-[#151236]">
        <div className="relative flex min-h-[520px] flex-col justify-between sm:min-h-[560px] lg:min-h-[580px]">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={activeSlide.id}
              initial={{ x: direction * 90, opacity: 0.25, scale: 1.04 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: -direction * 90, opacity: 0 }}
              transition={{
                x: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.55 },
                scale: { duration: 6, ease: [0.16, 1, 0.3, 1] },
              }}
              className="absolute inset-0 will-change-transform"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSlide.image}
                alt={activeSlide.accentWord}
                className="h-full w-full object-cover object-center brightness-[0.98] contrast-[1.06]"
              />
            </motion.div>
          </AnimatePresence>

          {/* Rich Deep-Indigo Editorial Gradient Overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(17,14,46,0.92) 0%, rgba(21,18,54,0.78) 42%, rgba(21,18,54,0.36) 72%, rgba(21,18,54,0.18) 100%)",
            }}
          />

          {/* Edge Slider Arrows (Desktop) */}
          <button
            type="button"
            onClick={() => goSlide(-1)}
            aria-label="Previous hero slide"
            className="absolute left-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#151236]/75 text-white shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-[#5b45ff] md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => goSlide(1)}
            aria-label="Next hero slide"
            className="absolute right-3 top-[22%] z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#151236]/75 text-white shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-[#5b45ff] md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* BOTTOM-ANCHORED SMART TRIYARDS ADVISOR FLUSH TO FAR RIGHT EDGE */}
          <motion.div
            initial={{ opacity: 0, x: 24, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 0.3, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute bottom-0 right-0 z-20 hidden select-none lg:block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/triyards-hero-girl.png"
              alt="Triyards Property Advisor presenting key of your home"
              className="h-[455px] w-auto object-contain object-bottom drop-shadow-[0_18px_38px_rgba(10,8,34,0.55)] xl:h-[495px]"
            />
          </motion.div>

          {/* TOP META BAR */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.badge}
                initial={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 backdrop-blur-md"
              >
                <Home className="h-3.5 w-3.5 text-[#a998ff]" />
                <span className="text-xs font-bold text-white">
                  {activeSlide.badge}
                </span>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-2.5">
              {/* Trusted Pill */}
              <div className="hidden items-center gap-2.5 rounded-full border border-white/25 bg-[#151236]/70 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
                <div className="flex -space-x-1.5">
                  {AVATARS.map((src, i) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={i}
                      src={src}
                      alt=""
                      className="h-6 w-6 rounded-full border-2 border-[#151236] object-cover"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-bold text-white">
                  Trusted by 25K+ Families
                </span>
              </div>

              {/* Mobile Prev-Next Pills + Counter */}
              <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-[#151236]/75 px-2 py-1 backdrop-blur-md md:hidden">
                <button
                  type="button"
                  onClick={() => goSlide(-1)}
                  aria-label="Previous slide"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-[#5b45ff]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-1 text-[11px] font-extrabold text-white tabular-nums">
                  {activeSlide.num} / 0{HERO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() => goSlide(1)}
                  aria-label="Next slide"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-[#5b45ff]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* MAIN 2-COLUMN HERO BODY: LEFT HEADLINE + SEARCH BOX ON LEFT OF BOTTOM-RIGHT ADVISOR */}
          <div className="relative z-10 px-5 py-6 sm:px-10 lg:px-12 xl:px-14">
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-4">
              {/* LEFT EDITORIAL HEADLINE WITH SLOW FALLING LETTERS */}
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.id}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={{
                      hidden: {},
                      visible: { transition: { staggerChildren: 0.055 } },
                      exit: {
                        opacity: 0,
                        y: 14,
                        filter: "blur(6px)",
                        transition: { duration: 0.25, ease: "easeIn" },
                      },
                    }}
                  >
                    <h1 className="text-[2rem] font-extrabold leading-[1.12] tracking-tight text-white drop-shadow-sm sm:text-[2.85rem] lg:text-[3.35rem]">
                      {activeSlide.headlineTop.split(" ").map((word, wIdx) => (
                        <span
                          key={`${activeSlide.id}-w-${wIdx}`}
                          className="mr-[0.26em] inline-block whitespace-nowrap align-bottom"
                        >
                          {word.split("").map((char, cIdx) => (
                            <motion.span
                              key={`${activeSlide.id}-w-${wIdx}-c-${cIdx}`}
                              className="inline-block will-change-transform"
                              variants={{
                                hidden: {
                                  y: -96,
                                  opacity: 0,
                                  rotateZ: -6,
                                  scale: 1.12,
                                  filter: "blur(6px)",
                                },
                                visible: {
                                  y: 0,
                                  opacity: 1,
                                  rotateZ: 0,
                                  scale: 1,
                                  filter: "blur(0px)",
                                  transition: {
                                    type: "spring",
                                    stiffness: 115,
                                    damping: 14,
                                    mass: 1.05,
                                  },
                                },
                              }}
                            >
                              {char}
                            </motion.span>
                          ))}
                        </span>
                      ))}{" "}
                      <span className="relative inline-block whitespace-nowrap pb-2 align-bottom">
                        {activeSlide.accentWord.split("").map((char, cIdx) => (
                          <motion.span
                            key={`${activeSlide.id}-accent-${cIdx}`}
                            className="inline-block bg-gradient-to-b from-white via-[#d8ccff] to-[#9b87ff] bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(155,135,255,0.45)] will-change-transform"
                            variants={{
                              hidden: {
                                y: -110,
                                opacity: 0,
                                rotateZ: 6,
                                scale: 1.18,
                                filter: "blur(8px)",
                              },
                              visible: {
                                y: 0,
                                opacity: 1,
                                rotateZ: 0,
                                scale: 1,
                                filter: "blur(0px)",
                                transition: {
                                  type: "spring",
                                  stiffness: 110,
                                  damping: 13,
                                  mass: 1.1,
                                },
                              },
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                        <svg
                          viewBox="0 0 180 14"
                          className="absolute bottom-0 left-0 h-2.5 w-full text-[#7c66ff]"
                          preserveAspectRatio="none"
                          aria-hidden
                        >
                          <motion.path
                            d="M2 10 Q 90 1 178 9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{
                              pathLength: { delay: 1.55, duration: 0.75, ease: [0.16, 1, 0.3, 1] },
                              opacity: { delay: 1.55, duration: 0.25 },
                            }}
                          />
                        </svg>
                      </span>
                    </h1>

                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
                        visible: {
                          opacity: 1,
                          y: 0,
                          filter: "blur(0px)",
                          transition: { delay: 1.4, duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                        },
                      }}
                      className="mt-4 max-w-md text-xs font-medium leading-relaxed text-indigo-100/90 sm:text-sm"
                    >
                      {activeSlide.subtitle}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 flex flex-wrap items-center gap-2.5"
                >
                  <Link
                    href={activeSlide.href}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-5 py-2.5 text-xs font-extrabold text-[#151236] shadow-[0_10px_28px_rgba(250,204,21,0.4)] transition-all hover:brightness-105 sm:text-sm"
                  >
                    <Award className="h-4 w-4 text-[#151236]" />
                    Explore Projects
                  </Link>
                  {onBookVisit && (
                    <button
                      type="button"
                      onClick={onBookVisit}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-[#151236] shadow-md transition-colors hover:bg-[#f3f1ff] sm:text-sm"
                    >
                      <CalendarCheck2 className="h-4 w-4 text-[#5b45ff]" />
                      Schedule Visit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/25"
                  >
                    <Play className="h-3.5 w-3.5 fill-white text-white" />
                    Watch Film
                  </button>
                </motion.div>
              </div>

              {/* SEARCH CARD SITS ON LEFT OF THE RIGHT-ANCHORED ADVISOR */}
              <div className="lg:col-span-7 lg:pr-[245px] xl:pr-[275px]">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 mx-auto w-full max-w-md rounded-3xl border border-[#d9d2ff] bg-white/95 p-5 shadow-[0_24px_60px_rgba(17,14,46,0.38)] backdrop-blur-xl lg:ml-auto lg:mr-0 lg:max-w-[385px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3f1ff] text-[#5b45ff]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <p className="text-sm font-extrabold text-[#151236]">
                        Find Your Property
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                      Zero Brokerage
                    </span>
                  </div>

                  {/* Buy / New Projects / Commercial Segmented Tabs */}
                  <div className="mt-3.5 grid grid-cols-3 gap-1 rounded-2xl border border-[#ece9fc] bg-[#f8f7ff] p-1">
                    {SEARCH_TABS.map(({ key, label, icon: Icon }) => {
                      const act = activeTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setActiveTab(key)}
                          className={cn(
                            "inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold transition-all",
                            act
                              ? "bg-[#151236] text-white shadow-sm"
                              : "text-[#5f5d7a] hover:bg-white hover:text-[#5b45ff]"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search Fields */}
                  <div className="mt-3.5 space-y-2.5">
                    <label className="flex items-center gap-3 rounded-2xl border border-[#e3deff] bg-[#faf9ff] px-3.5 py-2.5 transition focus-within:border-[#5b45ff] focus-within:bg-white">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2eeff] text-[#5b45ff]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5f5d7a]">
                          Location
                        </span>
                        <select
                          aria-label="Select City"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full bg-transparent text-xs font-extrabold text-[#151236] outline-none"
                        >
                          <option value="">All Cities</option>
                          {cities.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <label className="flex items-center gap-2.5 rounded-2xl border border-[#e3deff] bg-[#faf9ff] px-3 py-2.5 transition focus-within:border-[#5b45ff] focus-within:bg-white">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2eeff] text-[#5b45ff]">
                          <Building2 className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5f5d7a]">
                            Property Type
                          </span>
                          <select
                            aria-label="Property Type"
                            value={propertyType}
                            onChange={(e) => setPropertyType(e.target.value)}
                            className="w-full bg-transparent text-xs font-extrabold text-[#151236] outline-none"
                          >
                            <option value="">Any Type</option>
                            {propertyTypes.map(({ value, label, count }) => (
                              <option key={value} value={value}>
                                {label}
                                {count > 0 ? ` (${count})` : ""}
                              </option>
                            ))}
                          </select>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 rounded-2xl border border-[#e3deff] bg-[#faf9ff] px-3 py-2.5 transition focus-within:border-[#5b45ff] focus-within:bg-white">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2eeff] text-[#5b45ff]">
                          <Wallet className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5f5d7a]">
                            Price Range
                          </span>
                          <select
                            aria-label="Select Budget"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            className="w-full bg-transparent text-xs font-extrabold text-[#151236] outline-none"
                          >
                            {HERO_BUDGET_OPTIONS.map(({ value, label }) => (
                              <option key={value || "any"} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Primary Search Button */}
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-6 text-xs font-extrabold text-[#151236] shadow-[0_10px_28px_rgba(250,204,21,0.38)] transition-all hover:brightness-105 sm:text-sm"
                  >
                    <Search className="h-4 w-4" strokeWidth={2.5} />
                    Search Properties
                  </button>
                </motion.div>
              </div>
            </div>
          </div>

          {/* BOTTOM CLEAN SLIDE SWITCHER STRIP */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 pb-4 sm:px-10 sm:pb-6 lg:pr-[300px] xl:pr-[335px]">
            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_SLIDES.map((s, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSlide(idx)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md transition-all",
                      active
                        ? "border-[#a998ff] bg-[#5b45ff] text-white shadow-md shadow-[#5b45ff]/35"
                        : "border-white/25 bg-[#151236]/65 text-indigo-100 hover:border-white/50 hover:bg-[#151236]/85"
                    )}
                  >
                    <span className="tabular-nums opacity-80">{s.num}</span> · {s.accentWord}
                  </button>
                );
              })}
            </div>

            <span className="hidden rounded-full border border-white/20 bg-[#151236]/65 px-2.5 py-1 text-[10px] font-bold text-indigo-100 backdrop-blur-md sm:inline-block tabular-nums">
              Slide {activeSlide.num} of 0{HERO_SLIDES.length}
            </span>
          </div>
        </div>
      </div>

      {/* WATCH FILM MODAL */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setVideoOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Property showcase video"
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              aria-label="Close video"
            >
              <X className="h-5 w-5" />
            </button>
            <video
              src={VIDEO_URL}
              controls
              autoPlay
              className="aspect-video w-full bg-black object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
}
