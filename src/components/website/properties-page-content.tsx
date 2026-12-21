"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Building2,
  Wallet,
  Bed,
  Bath,
  Maximize,
  Heart,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  ArrowRight,
  Camera,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import { HERO_BUDGET_OPTIONS } from "@/lib/website/get-hero-data";
import { IconSelect, FilterSelect } from "@/components/ui/select";

export type PropertyListing = {
  id: string;
  slug: string;
  title: string;
  address: string;
  city: string;
  price: number;
  type: string;
  status: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number | null;
  image: string | null;
  featured: boolean;
  isNewLaunch: boolean;
  photoCount: number;
  amenities: string[];
  createdAt: string;
};

const CITIES = [
  "All Cities",
  "Mumbai",
  "Pune",
  "Bangalore",
  "Hyderabad",
  "Gurgaon",
  "Noida",
  "Delhi",
  "Chennai",
];

const PROPERTY_TYPES = [
  { id: "APARTMENT", label: "Apartment" },
  { id: "VILLA", label: "Villa" },
  { id: "PENTHOUSE", label: "Penthouse" },
  { id: "HOUSE", label: "Independent House" },
  { id: "LAND", label: "Plot" },
];

const BHK_OPTIONS = [
  { label: "1 BHK", value: 1 },
  { label: "2 BHK", value: 2 },
  { label: "3 BHK", value: 3 },
  { label: "4+ BHK", value: 4 },
];

const AMENITY_OPTIONS = ["Swimming Pool", "Gym", "Parking", "Garden"];

const SORT_OPTIONS = [
  { id: "newest", label: "Newest First" },
  { id: "price_asc", label: "Price: Low to High" },
  { id: "price_desc", label: "Price: High to Low" },
];

const PRICE_MIN = 2000000;
const PRICE_MAX = 100000000;

function formatPriceLabel(amount: number) {
  if (amount >= 10000000) return `₹ ${(amount / 10000000).toFixed(0)} Cr+`;
  return `₹ ${(amount / 100000).toFixed(0)} Lakh`;
}

function formatPropertyTypeLabel(type: string) {
  const found = PROPERTY_TYPES.find((t) => t.id === type);
  return found ? found.label : type.replace(/_/g, " ");
}

function PropertyCard({
  property,
  view,
}: {
  property: PropertyListing;
  view: "grid" | "list";
}) {
  const [saved, setSaved] = useState(false);

  const badge = property.featured
    ? { label: "Featured", className: "bg-[#e9e4ff]/95 text-[#5b45ff] border border-[#d6ccff]" }
    : property.isNewLaunch
      ? { label: "New Launch", className: "bg-[#e4f9ec]/95 text-[#15803d] border border-[#bbf7d0]" }
      : null;

  const imgSrc =
    property.image ||
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000&h=640&fit=crop";

  if (view === "list") {
    return (
      <article className="group overflow-hidden rounded-2xl border border-[#ece9fc] bg-white transition-all duration-300 hover:border-[#5b45ff]/50 hover:shadow-[0_14px_36px_rgba(91,69,255,0.1)]">
        <div className="flex flex-col md:flex-row">
          {/* LEFT ARCHITECTURAL PHOTO */}
          <Link
            href={`/properties/${property.slug}`}
            className="relative aspect-[16/9] w-full shrink-0 overflow-hidden md:aspect-auto md:h-[208px] md:w-[300px] lg:w-[340px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgSrc}
              alt={property.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {badge && (
              <span
                className={cn(
                  "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md",
                  badge.className
                )}
              >
                {badge.label}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setSaved((s) => !s);
              }}
              aria-label="Save property"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 transition-colors hover:text-rose-500"
            >
              <Heart className={cn("h-3.5 w-3.5", saved && "fill-rose-500 text-rose-500")} />
            </button>
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-[#151236] backdrop-blur-md">
              <Camera className="h-3 w-3 text-[#5b45ff]" />
              {property.photoCount} Photos
            </span>
          </Link>

          {/* RIGHT CONTENT PANEL */}
          <div className="flex flex-1 flex-col justify-between p-4 sm:px-6 sm:py-4">
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider">
                    <span className="rounded bg-[#f2eeff] px-2 py-0.5 text-[#5b45ff] border border-[#e2dcff]">
                      {formatPropertyTypeLabel(property.type)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="h-3 w-3" /> RERA Verified
                    </span>
                  </div>

                  <Link href={`/properties/${property.slug}`}>
                    <h3 className="mt-1.5 text-lg font-bold leading-snug text-[#151236] transition-colors group-hover:text-[#5b45ff] sm:text-xl">
                      {property.title}
                    </h3>
                  </Link>

                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#64627f]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5b45ff]" />
                    <span>
                      {property.address}, {property.city}
                    </span>
                  </p>
                </div>

                <div className="shrink-0 sm:text-right">
                  <p className="text-xl font-extrabold text-[#151236] sm:text-2xl">
                    {formatINR(property.price)}
                  </p>
                  <p className="text-[10px] font-semibold text-[#5b45ff]">
                    Zero Buyer Brokerage
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ece9fc] bg-[#f8f7ff] px-3.5 py-2">
                <div className="flex flex-wrap items-center gap-4 text-xs sm:gap-6">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#151236]">
                    <Bed className="h-3.5 w-3.5 text-[#5b45ff]" />
                    {property.bedrooms || "—"} BHK
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#151236]">
                    <Bath className="h-3.5 w-3.5 text-[#5b45ff]" />
                    {property.bathrooms || "—"} Baths
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#151236]">
                    <Maximize className="h-3.5 w-3.5 text-[#5b45ff]" />
                    {property.sqft ? `${property.sqft.toLocaleString()} sq.ft` : "—"}
                  </span>
                </div>

                {property.amenities.length > 0 && (
                  <div className="hidden flex-wrap items-center gap-1.5 xl:flex">
                    {property.amenities.slice(0, 3).map((am) => (
                      <span
                        key={am}
                        className="rounded-full border border-[#e7e2ff] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#5f5d7a]"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f2effd] pt-2.5">
              <span className="text-[11px] font-medium text-[#64627f]">
                Direct Developer Inventory · Instant Site Visit Available
              </span>

              <Link
                href={`/properties/${property.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-5 py-2 text-xs font-extrabold text-[#151236] shadow-sm shadow-[#FACC15]/30 transition-all hover:brightness-105"
              >
                View Details
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Optional Grid View card
  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e8dcc8] bg-white transition-all hover:border-[#c9a962] hover:shadow-lg">
      <div className="relative h-56 shrink-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {badge && (
          <span
            className={cn(
              "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide backdrop-blur-md",
              badge.className
            )}
          >
            {badge.label}
          </span>
        )}
        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-label="Save property"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-400 transition-colors hover:text-rose-500"
        >
          <Heart className={cn("h-4 w-4", saved && "fill-rose-500 text-rose-500")} />
        </button>
        <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#0c2340]">
          <Camera className="h-3 w-3 text-[#b8922f]" />
          {property.photoCount} Photos
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif line-clamp-2 text-lg font-semibold text-[#0c2340]">
            {property.title}
          </h3>
          <p className="shrink-0 text-base font-bold text-[#9a7420]">
            {formatINR(property.price)}
          </p>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#b8922f]" />
          <span className="line-clamp-1">
            {property.address}, {property.city}
          </span>
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center text-xs text-slate-600">
          <div>
            <Bed className="mx-auto mb-1 h-4 w-4 text-[#b8922f]" />
            <span className="font-semibold text-[#0c2340]">{property.bedrooms || "—"}</span>
            <p className="text-[10px] text-slate-400">Bedrooms</p>
          </div>
          <div>
            <Bath className="mx-auto mb-1 h-4 w-4 text-[#b8922f]" />
            <span className="font-semibold text-[#0c2340]">{property.bathrooms || "—"}</span>
            <p className="text-[10px] text-slate-400">Bathrooms</p>
          </div>
          <div>
            <Maximize className="mx-auto mb-1 h-4 w-4 text-[#b8922f]" />
            <span className="font-semibold text-[#0c2340]">
              {property.sqft ? property.sqft.toLocaleString() : "—"}
            </span>
            <p className="text-[10px] text-slate-400">Sq.Ft.</p>
          </div>
        </div>

        <Link
          href={`/properties/${property.slug}`}
          className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-4 py-2.5 text-xs font-extrabold text-[#151236] shadow-sm shadow-[#FACC15]/30 transition-all hover:brightness-105"
        >
          View Details <ArrowRight className="h-4 w-4 text-[#151236]" />
        </Link>
      </div>
    </article>
  );
}

function FiltersPanel({
  city,
  setCity,
  types,
  setTypes,
  priceMax,
  setPriceMax,
  bhk,
  setBhk,
  amenities,
  setAmenities,
  onApply,
  onReset,
  className,
  cityOptions = CITIES,
}: {
  city: string;
  setCity: (v: string) => void;
  types: string[];
  setTypes: (v: string[]) => void;
  priceMax: number;
  setPriceMax: (v: number) => void;
  bhk: number | null;
  setBhk: (v: number | null) => void;
  amenities: string[];
  setAmenities: (v: string[]) => void;
  onApply?: () => void;
  onReset: () => void;
  className?: string;
  cityOptions?: string[];
}) {
  const toggleType = (id: string) => {
    setTypes(types.includes(id) ? types.filter((t) => t !== id) : [...types, id]);
  };

  const toggleAmenity = (a: string) => {
    setAmenities(amenities.includes(a) ? amenities.filter((x) => x !== a) : [...amenities, a]);
  };

  return (
    <div className={cn("rounded-2xl border border-[#e8dcc8] bg-white p-5 shadow-sm", className)}>
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="font-serif text-base font-semibold text-[#0c2340]">Refine Search</h2>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-[#e8dcc8] bg-[#faf8f5] px-3 py-1 text-xs font-semibold text-[#0c2340] transition-colors hover:border-[#b8922f]"
        >
          Reset
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Location
          </label>
          <FilterSelect
            value={city}
            onChange={(e) => setCity(e.target.value)}
            options={cityOptions.map((c) => ({ value: c, label: c }))}
            className="w-full min-w-0"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Property Type
          </label>
          <div className="space-y-2">
            {PROPERTY_TYPES.map(({ id, label }) => (
              <label key={id} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={types.includes(id)}
                  onChange={() => toggleType(id)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0c2340]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Budget Limit
          </label>
          <p className="mb-2 text-xs font-semibold text-[#9a7420]">
            Up to {formatPriceLabel(priceMax)}
          </p>
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={500000}
            value={priceMax}
            onChange={(e) => setPriceMax(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-[#0c2340]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>₹ 20 Lakh</span>
            <span>₹ 10 Cr+</span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Configuration
          </label>
          <div className="grid grid-cols-2 gap-2">
            {BHK_OPTIONS.map(({ label, value }) => (
              <button
                key={label}
                type="button"
                onClick={() => setBhk(bhk === value ? null : value)}
                className={cn(
                  "rounded-xl border py-2 text-xs font-semibold transition-all",
                  bhk === value
                    ? "border-[#0c2340] bg-[#0c2340] text-white"
                    : "border-[#e8dcc8] bg-[#faf8f5]/60 text-slate-700 hover:border-[#b8922f]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Amenities
          </label>
          <div className="space-y-2">
            {AMENITY_OPTIONS.map((a) => (
              <label key={a} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={amenities.includes(a)}
                  onChange={() => toggleAmenity(a)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0c2340]"
                />
                {a}
              </label>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onApply}
        className="mt-6 w-full rounded-full bg-[#0c2340] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#173a66]"
      >
        Apply Filters
      </button>
    </div>
  );
}

type PropertiesPageContentProps = {
  properties: PropertyListing[];
  cities?: string[];
  initialFilters?: {
    search?: string;
    type?: string;
    status?: string;
    budget?: string;
  };
};

function budgetToPrices(budget?: string) {
  const opt = HERO_BUDGET_OPTIONS.find((b) => b.value === budget);
  if (!opt) return { minPrice: null as number | null, maxPrice: PRICE_MAX };
  return {
    minPrice: opt.minPrice,
    maxPrice: opt.maxPrice ?? PRICE_MAX,
  };
}

export function PropertiesPageContent({
  properties,
  cities = [],
  initialFilters = {},
}: PropertiesPageContentProps) {
  const cityOptions = ["All Cities", ...(cities.length > 0 ? cities : CITIES.slice(1))];
  const initialCity = initialFilters.search || "All Cities";
  const initialTypes = initialFilters.type ? [initialFilters.type] : [];
  const { minPrice: initMin, maxPrice: initMax } = budgetToPrices(initialFilters.budget);

  const [heroCity, setHeroCity] = useState(initialCity === "All Cities" ? "All Cities" : initialCity);
  const [heroType, setHeroType] = useState(initialFilters.type || "Any Type");
  const [heroPrice, setHeroPrice] = useState(initialFilters.budget ?? "");

  const [city, setCity] = useState(initialCity);
  const [types, setTypes] = useState<string[]>(initialTypes);
  const [priceMax, setPriceMax] = useState(initMax);
  const [priceMin, setPriceMin] = useState(initMin ?? 0);
  const [statusFilter, setStatusFilter] = useState(initialFilters.status || "");
  const [bhk, setBhk] = useState<number | null>(null);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState("newest");
  // Default to "list" so each row showcases 1 clean, wide luxury property card
  const [view, setView] = useState<"grid" | "list">("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [applied, setApplied] = useState({
    city: initialCity,
    types: initialTypes,
    priceMin: initMin ?? 0,
    priceMax: initMax,
    status: initialFilters.status || "",
    bhk: null as number | null,
    amenities: [] as string[],
  });

  const resetFilters = () => {
    setCity("All Cities");
    setHeroCity("All Cities");
    setTypes([]);
    setHeroType("Any Type");
    setPriceMax(PRICE_MAX);
    setPriceMin(0);
    setHeroPrice("");
    setStatusFilter("");
    setBhk(null);
    setAmenities([]);
    setApplied({
      city: "All Cities",
      types: [],
      priceMin: 0,
      priceMax: PRICE_MAX,
      status: "",
      bhk: null,
      amenities: [],
    });
  };

  const applyFilters = () => {
    setApplied({ city, types, priceMin, priceMax, status: statusFilter, bhk, amenities });
    setFiltersOpen(false);
  };

  const runHeroSearch = () => {
    setCity(heroCity);
    const budgetOpt = HERO_BUDGET_OPTIONS.find((b) => b.value === heroPrice);
    const maxP = budgetOpt?.maxPrice ?? PRICE_MAX;
    const minP = budgetOpt?.minPrice ?? 0;
    setPriceMax(maxP);
    setPriceMin(minP);
    setApplied({
      city: heroCity,
      types: heroType === "Any Type" ? [] : [heroType],
      priceMin: minP,
      priceMax: maxP,
      status: statusFilter,
      bhk,
      amenities,
    });
    if (heroType !== "Any Type") setTypes([heroType]);
    else setTypes([]);
  };

  const filtered = useMemo(() => {
    let list = [...properties];

    if (applied.city !== "All Cities") {
      list = list.filter((p) => p.city.toLowerCase().includes(applied.city.toLowerCase()));
    }
    if (applied.types.length > 0) {
      list = list.filter((p) => applied.types.includes(p.type));
    }
    if (applied.status) {
      list = list.filter((p) => p.status === applied.status);
    }
    list = list.filter((p) => p.price >= applied.priceMin && p.price <= applied.priceMax);
    if (applied.bhk !== null) {
      list = list.filter((p) => (applied.bhk === 4 ? p.bedrooms >= 4 : p.bedrooms === applied.bhk));
    }
    if (applied.amenities.length > 0) {
      list = list.filter(
        (p) => p.amenities.length === 0 || applied.amenities.every((a) => p.amenities.includes(a))
      );
    }

    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return list;
  }, [properties, applied, sort]);

  return (
    <div className="min-h-screen bg-[#f8f7ff]">
      {/* HEADER BAND */}
      <section className="relative overflow-hidden border-b border-[#ece9fc] bg-gradient-to-r from-[#1a1546] via-[#36279c] to-[#5b45ff]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1800&fit=crop&q=85)",
          }}
        />
        <div className="relative z-10 mx-auto w-full px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#d4ccff]">
            <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
            Curated Residences
          </p>
          <h1 className="mt-1.5 text-center text-2xl font-extrabold text-white sm:text-3xl">
            {applied.city !== "All Cities"
              ? `Luxury Properties in ${applied.city}`
              : "Explore Handpicked Properties"}
          </h1>
          <p className="mx-auto mt-1.5 max-w-xl text-center text-xs text-indigo-100 sm:text-sm">
            {properties.length}+ RERA-verified listings across prime Indian cities — zero buyer brokerage
          </p>

          <div className="mx-auto mt-5 max-w-5xl rounded-2xl border border-[#e7e2ff] bg-white p-2 sm:p-2.5 shadow-[0_16px_40px_rgba(26,21,70,0.2)]">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <IconSelect
                icon={<MapPin className="h-4 w-4 shrink-0 text-[#5b45ff]" strokeWidth={1.75} />}
                value={heroCity}
                onChange={(e) => setHeroCity(e.target.value)}
                shellClassName="border-[#e7e2ff]"
              >
                {cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c === "All Cities" ? "Select City" : c}
                  </option>
                ))}
              </IconSelect>
              <IconSelect
                icon={<Building2 className="h-4 w-4 shrink-0 text-[#5b45ff]" strokeWidth={1.75} />}
                value={heroType}
                onChange={(e) => setHeroType(e.target.value)}
                shellClassName="border-[#e7e2ff]"
              >
                <option value="Any Type">Any Type</option>
                {PROPERTY_TYPES.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </IconSelect>
              <IconSelect
                icon={<Wallet className="h-4 w-4 shrink-0 text-[#5b45ff]" strokeWidth={1.75} />}
                value={heroPrice}
                onChange={(e) => setHeroPrice(e.target.value)}
                shellClassName="border-[#e7e2ff]"
              >
                {HERO_BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.value || "any"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </IconSelect>
              <button
                type="button"
                onClick={runHeroSearch}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] py-3 text-sm font-extrabold text-[#151236] shadow-sm shadow-[#FACC15]/30 transition-all hover:brightness-105 sm:col-span-2 lg:col-span-1"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN LISTING WORKSPACE — FULL SCREEN-TO-SCREEN WIDTH */}
      <div className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden w-full shrink-0 lg:block lg:w-[275px] xl:w-[295px]">
            <div className="sticky top-24">
              <FiltersPanel
                city={city}
                setCity={setCity}
                types={types}
                setTypes={setTypes}
                priceMax={priceMax}
                setPriceMax={setPriceMax}
                bhk={bhk}
                setBhk={setBhk}
                amenities={amenities}
                setAmenities={setAmenities}
                onApply={applyFilters}
                onReset={resetFilters}
                cityOptions={cityOptions}
              />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8dcc8] bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-[#e8dcc8] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#0c2340] lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#b8922f]" />
                  Filters
                </button>
                <p className="text-sm font-semibold text-[#0c2340] sm:text-base">
                  <span className="font-bold text-[#9a7420]">{filtered.length}</span>{" "}
                  {filtered.length === 1 ? "Property" : "Properties"} Available
                  {applied.city !== "All Cities" ? ` in ${applied.city}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <FilterSelect
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  options={SORT_OPTIONS.map((o) => ({ value: o.id, label: `Sort: ${o.label}` }))}
                  className="min-w-[165px] py-2 text-xs sm:text-sm"
                />
                <div className="flex rounded-xl border border-[#e8dcc8] bg-[#faf8f5] p-0.5">
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label="Single column list view"
                    title="One property per row"
                    className={cn(
                      "rounded-lg p-2 transition-colors",
                      view === "list"
                        ? "bg-[#0c2340] text-white"
                        : "text-slate-400 hover:text-[#0c2340]"
                    )}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    title="Grid view"
                    className={cn(
                      "rounded-lg p-2 transition-colors",
                      view === "grid"
                        ? "bg-[#0c2340] text-white"
                        : "text-slate-400 hover:text-[#0c2340]"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Single-per-row List / Grid */}
            {filtered.length > 0 ? (
              <div
                className={cn(
                  view === "list"
                    ? "flex flex-col gap-5"
                    : "grid grid-cols-1 gap-5 sm:grid-cols-2"
                )}
              >
                {filtered.map((property) => (
                  <PropertyCard key={property.id} property={property} view={view} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d6c5a7] bg-white py-16 text-center">
                <p className="font-serif text-xl font-semibold text-[#0c2340]">
                  No properties match your filters
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Try adjusting filters or searching a different city
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-[#0c2340] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173a66]"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-black/40"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#0c2340]">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FiltersPanel
              city={city}
              setCity={setCity}
              types={types}
              setTypes={setTypes}
              priceMax={priceMax}
              setPriceMax={setPriceMax}
              bhk={bhk}
              setBhk={setBhk}
              amenities={amenities}
              setAmenities={setAmenities}
              onApply={applyFilters}
              onReset={resetFilters}
              cityOptions={cityOptions}
              className="border-0 p-0 shadow-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
