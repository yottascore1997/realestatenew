"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  MapPin,
  Search,
  ArrowRight,
  Star,
  Home,
  Route,
  Trees,
  TrainFront,
  GraduationCap,
  HeartPulse,
  ShoppingBag,
  CheckCircle2,
  Heart,
  Plus,
  Minus,
  Crosshair,
  Box,
  TrendingUp,
  BarChart3,
  Coins,
  Building2,
} from "lucide-react";
import {
  slugifyLocality,
  type LocalityProfile,
  type LocalityProjectCard,
} from "@/lib/website/localities-data";
import { DiscoveryModals } from "@/components/website/discovery-modals";
import { formatPriceRange, cn } from "@/lib/utils";

function AmenityIcon({ kind }: { kind: string }) {
  if (kind === "school") return <GraduationCap className="h-4 w-4 text-[#151236]" />;
  if (kind === "hospital") return <HeartPulse className="h-4 w-4 text-rose-500" />;
  if (kind === "mall") return <ShoppingBag className="h-4 w-4 text-[#5b45ff]" />;
  if (kind === "metro") return <TrainFront className="h-4 w-4 text-sky-600" />;
  return <Trees className="h-4 w-4 text-emerald-600" />;
}

export function LocalityExplorerView({
  profile,
  projects,
  allLocalities,
}: {
  profile: LocalityProfile;
  projects: LocalityProjectCard[];
  allLocalities: LocalityProfile[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mapTab, setMapTab] = useState<"map" | "insights" | "trends">("map");
  const [zoom, setZoom] = useState(1);
  const [selectedPin, setSelectedPin] = useState<string>(profile.name);
  const [tourOpen, setTourOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/localities/${slugifyLocality(trimmed)}`);
  };

  return (
    <div className="bg-[#f8f7ff] pb-14">
      <DiscoveryModals
        activeModal={tourOpen ? "tour3d" : null}
        onClose={() => setTourOpen(false)}
        projects={projects.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          location: p.location,
          city: p.city,
          priceFrom: p.priceFrom,
          bhk: p.bhk,
          image: p.image,
        }))}
      />

      {/* 1. HERO SEARCH BANNER */}
      <section className="relative overflow-hidden bg-[#151236] py-10 text-white sm:py-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.heroImage}
          alt={profile.name}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(17,14,46,0.96) 0%, rgba(21,18,54,0.84) 44%, rgba(21,18,54,0.38) 100%)",
          }}
        />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#c7bcff]">
            Explore · Discover · Plan
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Explore <span className="text-[#a998ff]">Localities</span>
          </h1>
          <p className="mt-2 max-w-xl text-xs font-medium leading-relaxed text-indigo-100/90 sm:text-sm">
            Discover the best neighbourhoods in {profile.city} with real data on connectivity, schools, rental yield, and verified projects.
          </p>

          {/* Search Input */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 flex max-w-2xl items-center gap-2 rounded-2xl border border-white/20 bg-white p-1.5 shadow-2xl"
          >
            <div className="flex flex-1 items-center gap-2.5 pl-3">
              <MapPin className="h-4 w-4 shrink-0 text-[#5b45ff]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search locality (e.g. Manish Nagar, Dharampeth, Besa...)"
                className="w-full bg-transparent text-xs font-semibold text-[#151236] outline-none placeholder:text-[#8c89a6] sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-110 sm:text-sm"
            >
              <Search className="h-3.5 w-3.5" /> Explore <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Quick Locality Switcher Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {allLocalities.map((loc) => {
              const active = loc.slug === profile.slug;
              return (
                <Link
                  key={loc.slug}
                  href={`/localities/${loc.slug}`}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md transition",
                    active
                      ? "border-[#a998ff] bg-[#5b45ff] text-white shadow-md"
                      : "border-white/25 bg-[#151236]/60 text-indigo-100 hover:border-white/60 hover:bg-[#151236]"
                  )}
                >
                  {loc.name}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mt-6 w-full space-y-6 px-4 sm:px-6 lg:px-10">
        {/* 2. SPOTLIGHT CARD + INTERACTIVE MAP / INSIGHTS / PRICE TRENDS */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Spotlight Card & 4 Micro Stat Pills */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#d9d2ff] bg-white p-4 shadow-sm sm:p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="relative h-44 overflow-hidden rounded-xl sm:col-span-5 sm:h-auto sm:min-h-[190px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.heroImage}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151236]/85 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-[#151236]/85 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                    <MapPin className="h-3 w-3 text-[#a998ff]" />
                    {profile.distanceNote}
                  </span>
                </div>

                <div className="flex flex-col justify-between sm:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xl font-extrabold text-[#151236] sm:text-2xl">
                        {profile.name}
                      </h2>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                        {profile.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#5f5d7a]">
                      {profile.city}, {profile.state}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-extrabold text-[#151236]">{profile.rating}/5</span>
                      <span className="font-medium text-[#5f5d7a]">
                        (Based on {profile.reviewCountLabel})
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#4f4b6e]">
                      {profile.description}
                    </p>
                  </div>

                  <a
                    href="#locality-projects"
                    className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3.5 py-2 text-xs font-extrabold text-[#4338ca] transition hover:bg-[#5b45ff] hover:text-white"
                  >
                    View Projects in {profile.name} <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* 4 Micro Stat Pills */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#e3deff] bg-white p-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#5f5d7a]">
                  <Home className="h-3.5 w-3.5 text-[#5b45ff]" />
                  Avg. Price
                </div>
                <p className="mt-1 text-xs font-extrabold text-[#151236] tabular-nums">
                  {profile.compactPrice}
                </p>
              </div>
              <div className="rounded-xl border border-[#e3deff] bg-white p-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#5f5d7a]">
                  <Route className="h-3.5 w-3.5 text-sky-600" />
                  Connectivity
                </div>
                <p className="mt-1 text-xs font-extrabold text-[#151236]">
                  {profile.connectivityScore}
                </p>
              </div>
              <div className="rounded-xl border border-[#e3deff] bg-white p-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#5f5d7a]">
                  <Trees className="h-3.5 w-3.5 text-emerald-600" />
                  Green Cover
                </div>
                <p className="mt-1 text-xs font-extrabold text-[#151236]">{profile.greenCover}</p>
              </div>
              <div className="rounded-xl border border-[#e3deff] bg-white p-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#5f5d7a]">
                  <TrainFront className="h-3.5 w-3.5 text-amber-600" />
                  Nearby Metro
                </div>
                <p className="mt-1 text-xs font-extrabold text-[#151236] tabular-nums">
                  {profile.nearbyMetro}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Map / Area Insights / Price Trends */}
          <div className="relative flex min-h-[340px] flex-col overflow-hidden rounded-2xl border border-[#d9d2ff] bg-white shadow-sm lg:col-span-7">
            {/* Floating Tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece9fc] bg-[#f8f7ff] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMapTab("map")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition",
                    mapTab === "map"
                      ? "bg-[#151236] text-white shadow-sm"
                      : "bg-white text-[#5f5d7a] border border-[#e3deff] hover:text-[#151236]"
                  )}
                >
                  <MapPin className="h-3.5 w-3.5" /> Map View
                </button>
                <button
                  type="button"
                  onClick={() => setMapTab("insights")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition",
                    mapTab === "insights"
                      ? "bg-[#151236] text-white shadow-sm"
                      : "bg-white text-[#5f5d7a] border border-[#e3deff] hover:text-[#151236]"
                  )}
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Area Insights
                </button>
                <button
                  type="button"
                  onClick={() => setMapTab("trends")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition",
                    mapTab === "trends"
                      ? "bg-[#151236] text-white shadow-sm"
                      : "bg-white text-[#5f5d7a] border border-[#e3deff] hover:text-[#151236]"
                  )}
                >
                  <TrendingUp className="h-3.5 w-3.5" /> Price Trends
                </button>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                {profile.yoyGrowth}
              </span>
            </div>

            {mapTab === "map" && (
              <div className="relative flex-1 overflow-hidden bg-[#f2f0ff]">
                <div
                  className="relative h-full min-h-[290px] w-full transition-transform duration-300"
                  style={{ transform: `scale(${zoom})`, transformOrigin: "54% 52%" }}
                >
                  {/* Vector Neighbourhood Street Map */}
                  <svg
                    viewBox="0 0 800 380"
                    className="h-full w-full"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <rect width="800" height="380" fill="#f3f1ff" />
                    <path
                      d="M-20 80 Q 220 120 420 95 T 830 140 M-20 260 Q 240 210 520 265 T 830 230"
                      stroke="#ffffff"
                      strokeWidth="14"
                      fill="none"
                    />
                    <path
                      d="M160 -10 L 230 390 M440 -10 L 390 390 M620 -10 L 660 390"
                      stroke="#ffffff"
                      strokeWidth="11"
                      fill="none"
                    />
                    <path
                      d="M50 40 L 740 330 M710 20 L 90 350"
                      stroke="#e3deff"
                      strokeWidth="4"
                      fill="none"
                    />
                    <rect x="65" y="130" width="95" height="62" rx="14" fill="#d1fae5" opacity="0.85" />
                    <rect x="520" y="150" width="110" height="72" rx="14" fill="#e0e7ff" opacity="0.8" />
                  </svg>

                  {/* Interactive Landmark Pins */}
                  {profile.mapLandmarks.map((pin) => {
                    const isCenter = pin.kind === "center";
                    const isSelected = selectedPin === pin.label;
                    return (
                      <button
                        key={pin.label}
                        type="button"
                        onClick={() => setSelectedPin(pin.label)}
                        style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 text-left transition hover:scale-105"
                      >
                        {isCenter ? (
                          <div className="flex flex-col items-center">
                            <div className="mb-1.5 flex items-center gap-2 rounded-xl border border-[#5b45ff] bg-[#151236] px-3 py-1.5 text-white shadow-xl">
                              <Building2 className="h-3.5 w-3.5 text-[#a998ff]" />
                              <div>
                                <p className="whitespace-nowrap text-xs font-extrabold">
                                  {pin.label}
                                </p>
                                <p className="text-[10px] font-bold text-amber-300">{pin.sub}</p>
                              </div>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg ring-8 ring-rose-500/20">
                              <MapPin className="h-4 w-4" />
                            </span>
                          </div>
                        ) : (
                          <div
                            className={cn(
                              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-md transition",
                              isSelected
                                ? "border-[#5b45ff] bg-[#5b45ff] text-white"
                                : "border-[#d9d2ff] bg-white text-[#151236]"
                            )}
                          >
                            {pin.kind === "metro" ? (
                              <TrainFront className="h-3 w-3 text-sky-500" />
                            ) : pin.kind === "school" ? (
                              <GraduationCap className="h-3 w-3 text-[#5b45ff]" />
                            ) : pin.kind === "hospital" ? (
                              <HeartPulse className="h-3 w-3 text-rose-500" />
                            ) : (
                              <MapPin className="h-3 w-3 text-emerald-600" />
                            )}
                            <span className="whitespace-nowrap">{pin.label}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Pin Footer Pill + Zoom Controls */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between">
                  <div className="pointer-events-auto rounded-xl border border-[#d9d2ff] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#151236] shadow-md backdrop-blur-sm">
                    Focused: <span className="text-[#5b45ff]">{selectedPin}</span>
                  </div>
                  <div className="pointer-events-auto flex flex-col gap-1 rounded-xl border border-[#d9d2ff] bg-white p-1 shadow-md">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                      className="rounded-lg p-1.5 text-[#151236] hover:bg-[#f3f1ff]"
                      aria-label="Zoom in"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                      className="rounded-lg p-1.5 text-[#151236] hover:bg-[#f3f1ff]"
                      aria-label="Zoom out"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setSelectedPin(profile.name);
                      }}
                      className="rounded-lg p-1.5 text-[#5b45ff] hover:bg-[#f3f1ff]"
                      aria-label="Reset map"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mapTab === "insights" && (
              <div className="grid flex-1 grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                {profile.livability.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col justify-between rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#151236]">{item.label}</span>
                      <span className="text-sm font-extrabold text-[#5b45ff] tabular-nums">
                        {item.score} / 10
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e6e1fb]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#5b45ff] to-[#10b981]"
                        style={{ width: `${item.score * 10}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {mapTab === "trends" && (
              <div className="flex-1 p-5">
                <p className="mb-3 text-xs font-extrabold text-[#151236]">
                  5-Year Price Appreciation (₹ / sq.ft)
                </p>
                <div className="h-[235px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={profile.priceHistory} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="locPriceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#5b45ff" stopOpacity={0.38} />
                          <stop offset="95%" stopColor="#5b45ff" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
                      <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #d9d2ff",
                          backgroundColor: "#151236",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                        itemStyle={{ color: "#fff" }}
                        formatter={(val) => [`₹${val}/sq.ft`, "Avg Rate"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="pricePerSqft"
                        stroke="#5b45ff"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#locPriceGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. AREA OVERVIEW + NEARBY AMENITIES + WHY CHOOSE & 3D */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Area Overview */}
          <div className="rounded-2xl border border-[#d9d2ff] bg-white p-5 shadow-sm lg:col-span-4">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
              <BarChart3 className="h-4 w-4 text-[#5b45ff]" />
              Area Overview
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
                <Home className="h-4 w-4 text-[#5b45ff]" />
                <p className="mt-2 text-[10px] font-bold text-[#5f5d7a]">Property Price</p>
                <p className="mt-0.5 text-xs font-extrabold text-[#151236] tabular-nums">
                  {profile.compactPrice}
                </p>
                <p className="text-[10px] font-medium text-[#5f5d7a]">/sq.ft</p>
              </div>
              <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
                <Coins className="h-4 w-4 text-amber-500" />
                <p className="mt-2 text-[10px] font-bold text-[#5f5d7a]">Rental Yield</p>
                <p className="mt-0.5 text-xs font-extrabold text-[#151236] tabular-nums">
                  {profile.rentalYield}
                </p>
                <p className="text-[10px] font-medium text-[#5f5d7a]">per annum</p>
              </div>
              <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <p className="mt-2 text-[10px] font-bold text-[#5f5d7a]">Avg. Rent</p>
                <p className="mt-0.5 text-xs font-extrabold text-[#151236] tabular-nums">
                  {profile.avgRent}
                </p>
                <p className="text-[10px] font-medium text-[#5f5d7a]">/month</p>
              </div>
            </div>
          </div>

          {/* Nearby Amenities */}
          <div className="rounded-2xl border border-[#d9d2ff] bg-white p-5 shadow-sm lg:col-span-4">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              Nearby Amenities
            </h3>
            <ul className="mt-3 space-y-2.5">
              {profile.amenities.map((a) => (
                <li
                  key={a.name}
                  className="flex items-center justify-between border-b border-[#f0edff] pb-2 text-xs last:border-0 last:pb-0"
                >
                  <span className="flex items-center gap-2.5 font-bold text-[#151236]">
                    <AmenityIcon kind={a.kind} />
                    {a.name}
                  </span>
                  <span className="font-extrabold text-[#5b45ff] tabular-nums">{a.distance}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Why Choose + 3D Project Preview */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d9d2ff] bg-white p-5 shadow-sm sm:flex-row lg:col-span-4">
            <div className="flex-1">
              <h3 className="text-base font-extrabold text-[#151236]">
                Why Choose {profile.name}?
              </h3>
              <ul className="mt-3 space-y-2">
                {profile.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-xs font-medium text-[#4f4b6e]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="group relative h-40 w-full shrink-0 overflow-hidden rounded-xl border border-[#d9d2ff] sm:h-auto sm:w-40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.heroImage}
                alt={`3D Tour ${profile.name}`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151236]/90 via-[#151236]/20 to-transparent" />
              <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between text-white">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold">
                  <Box className="h-3.5 w-3.5 text-[#a998ff]" /> Explore in 3D
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          </div>
        </div>

        {/* 4. PROJECTS IN THIS LOCALITY */}
        <section id="locality-projects" className="pt-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#151236] sm:text-2xl">
              Projects in <span className="text-[#5b45ff]">{profile.name}</span>
            </h2>
            <Link
              href={`/properties?search=${encodeURIComponent(profile.city)}`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5b45ff] hover:underline"
            >
              View All Projects <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="group overflow-hidden rounded-2xl border border-[#d9d2ff] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#5b45ff] hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#151236] shadow-sm">
                    <Heart className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="truncate text-sm font-extrabold text-[#151236] group-hover:text-[#5b45ff]">
                    {p.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">{p.bhk}</p>
                  <p className="mt-1.5 text-sm font-extrabold text-[#5b45ff] tabular-nums">
                    {p.priceFrom
                      ? formatPriceRange(p.priceFrom, p.priceTo ?? p.priceFrom * 1.45)
                      : "Price on Request"}
                  </p>
                  <div className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-0.5 text-[11px] font-bold text-[#151236]">
                    <MapPin className="h-3 w-3 text-[#5b45ff]" />
                    {p.location}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. SEO LOCALITIES DIRECTORY STRIP */}
        <section className="rounded-2xl border border-[#d9d2ff] bg-white p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-[#151236]">
            Popular Real Estate Localities in Nagpur
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {allLocalities.map((loc) => (
              <Link
                key={loc.slug}
                href={`/localities/${loc.slug}`}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-xs font-bold transition",
                  loc.slug === profile.slug
                    ? "border-[#5b45ff] bg-[#5b45ff] text-white"
                    : "border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                )}
              >
                {loc.name} · {loc.yoyGrowth}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
