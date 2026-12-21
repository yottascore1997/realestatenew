"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  X,
  MapPin,
  TrendingUp,
  GraduationCap,
  HeartPulse,
  ShoppingBag,
  TrainFront,
  ArrowRight,
  Rotate3d,
  Calculator,
  BarChart3,
  Scale,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export interface DiscoveryProjectItem {
  id: string;
  slug: string;
  name: string;
  location: string;
  city: string;
  priceFrom?: number | null;
  bhk?: string | null;
  possession?: string | null;
  image?: string | null;
}

export type DiscoveryModalType =
  | null
  | "locality"
  | "tour3d"
  | "compare"
  | "emi"
  | "roi";

const LOCALITIES = [
  {
    name: "Manish Nagar",
    city: "Nagpur",
    growth: "+12% YoY",
    avgRate: "₹5,850 / sq.ft",
    metro: "4 min to Metro",
    schools: "6 Top Schools",
    hospitals: "4 Multi-Specialty",
    shopping: "Central & Airport Hub",
    highlights: "High rental demand near Airport & MIHAN corridor with ready infrastructure.",
  },
  {
    name: "Wardha Road & MIHAN",
    city: "Nagpur",
    growth: "+15% YoY",
    avgRate: "₹5,400 / sq.ft",
    metro: "Direct Metro Spine",
    schools: "IIM, AIIMS & 5 Schools",
    hospitals: "AIIMS Within 8 min",
    shopping: "IT Park & Commercial",
    highlights: "Fastest-appreciating investment corridor driven by SEZ employment growth.",
  },
  {
    name: "Golf Course Extension",
    city: "Gurgaon",
    growth: "+14% YoY",
    avgRate: "₹18,200 / sq.ft",
    metro: "10 min Rapid Metro",
    schools: "8 International Schools",
    hospitals: "Artemis & Medanta 12m",
    shopping: "Luxury Malls & Clubs",
    highlights: "Flagship luxury high-rise corridor with strong NRI & corporate leasing.",
  },
  {
    name: "Bandra West",
    city: "Mumbai",
    growth: "+10% YoY",
    avgRate: "₹56,000 / sq.ft",
    metro: "Aqua Line & Bandra Stn",
    schools: "Premier Institutions",
    hospitals: "Lilavati Within 6 min",
    shopping: "Linking Rd & Promenade",
    highlights: "Ultra-prime sea-facing residences with enduring capital preservation.",
  },
];

const PANORAMA_SCENES = [
  {
    id: "living",
    label: "Sunlit Living Room",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=85",
  },
  {
    id: "balcony",
    label: "Skyline Balcony Deck",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2200&q=85",
  },
  {
    id: "pool",
    label: "Infinity Pool & Clubhouse",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2200&q=85",
  },
  {
    id: "tower",
    label: "Architectural Exterior",
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2200&q=85",
  },
];

export function DiscoveryModals({
  activeModal,
  onClose,
  projects,
}: {
  activeModal: DiscoveryModalType;
  onClose: () => void;
  projects: DiscoveryProjectItem[];
}) {
  const [selectedLocIdx, setSelectedLocIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [panX, setPanX] = useState(50);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  const [compareLeft, setCompareLeft] = useState(0);
  const [compareRight, setCompareRight] = useState(projects.length > 1 ? 1 : 0);

  // EMI state
  const [loanAmt, setLoanAmt] = useState(6500000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);

  // ROI state
  const [propPrice, setPropPrice] = useState(8500000);
  const [monthlyRent, setMonthlyRent] = useState(32000);
  const [appreciation, setAppreciation] = useState(11);

  if (!activeModal) return null;

  const monthlyRate = rate / 12 / 100;
  const months = tenure * 12;
  const emi =
    monthlyRate > 0
      ? Math.round(
          (loanAmt * monthlyRate * Math.pow(1 + monthlyRate, months)) /
            (Math.pow(1 + monthlyRate, months) - 1)
        )
      : Math.round(loanAmt / months);
  const totalPayable = emi * months;
  const totalInterest = totalPayable - loanAmt;

  const annualRent = monthlyRent * 12;
  const grossYield = propPrice > 0 ? ((annualRent / propPrice) * 100).toFixed(2) : "0";
  const projected5Yr = Math.round(propPrice * Math.pow(1 + appreciation / 100, 5));
  const netGain5Yr = projected5Yr - propPrice + annualRent * 5;

  const loc = LOCALITIES[selectedLocIdx] ?? LOCALITIES[0];
  const scene = PANORAMA_SCENES[sceneIdx] ?? PANORAMA_SCENES[0];
  const pA = projects[compareLeft] ?? projects[0];
  const pB = projects[compareRight] ?? projects[1] ?? projects[0];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#151236]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#d9d2ff] bg-white p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#e3deff] bg-[#f8f7ff] text-[#151236] transition hover:bg-[#5b45ff] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 1. LOCALITY INTELLIGENCE MODAL */}
        {activeModal === "locality" && (
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <MapPin className="h-3 w-3" /> Locality Intelligence
              </span>
              <h3 className="mt-2 text-2xl font-extrabold text-[#151236]">
                Neighbourhood Growth &amp; Connectivity
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {LOCALITIES.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelectedLocIdx(idx)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    selectedLocIdx === idx
                      ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                      : "border border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]"
                  }`}
                >
                  {item.name}, {item.city}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[#e3deff] bg-[#f8f7ff] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-lg font-extrabold text-[#151236]">
                    {loc.name}, {loc.city}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">{loc.highlights}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-700">
                    <TrendingUp className="h-3.5 w-3.5" /> {loc.growth}
                  </span>
                  <span className="rounded-xl bg-[#151236] px-3 py-1.5 text-xs font-extrabold text-white">
                    {loc.avgRate}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#e3deff] bg-white p-3">
                  <TrainFront className="h-4 w-4 text-[#5b45ff]" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#5f5d7a]">Transit</p>
                  <p className="text-xs font-extrabold text-[#151236]">{loc.metro}</p>
                </div>
                <div className="rounded-xl border border-[#e3deff] bg-white p-3">
                  <GraduationCap className="h-4 w-4 text-sky-600" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#5f5d7a]">Education</p>
                  <p className="text-xs font-extrabold text-[#151236]">{loc.schools}</p>
                </div>
                <div className="rounded-xl border border-[#e3deff] bg-white p-3">
                  <HeartPulse className="h-4 w-4 text-rose-600" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#5f5d7a]">Healthcare</p>
                  <p className="text-xs font-extrabold text-[#151236]">{loc.hospitals}</p>
                </div>
                <div className="rounded-xl border border-[#e3deff] bg-white p-3">
                  <ShoppingBag className="h-4 w-4 text-amber-600" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#5f5d7a]">Lifestyle</p>
                  <p className="text-xs font-extrabold text-[#151236]">{loc.shopping}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <Link
                  href={`/localities/${loc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full border border-[#d9d2ff] bg-white px-4 py-2.5 text-xs font-extrabold text-[#4338ca] hover:bg-[#f3f1ff]"
                >
                  Full {loc.name} Guide <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/properties?search=${encodeURIComponent(loc.city)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2.5 text-xs font-extrabold text-white shadow-md"
                >
                  Explore Properties in {loc.city} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 2. 360 PROJECT EXPERIENCE MODAL */}
        {activeModal === "tour3d" && (
          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <Rotate3d className="h-3.5 w-3.5" /> 360° Interactive Tour
              </span>
              <h3 className="mt-1.5 text-xl font-extrabold text-[#151236] sm:text-2xl">
                Drag Horizontally to Look Around ({scene.label})
              </h3>
            </div>

            <div
              className="relative h-72 cursor-grab select-none overflow-hidden rounded-2xl border border-[#d9d2ff] bg-[#151236] active:cursor-grabbing sm:h-96"
              onMouseDown={(e) => {
                draggingRef.current = true;
                lastXRef.current = e.clientX;
              }}
              onMouseMove={(e) => {
                if (!draggingRef.current) return;
                const dx = e.clientX - lastXRef.current;
                lastXRef.current = e.clientX;
                setPanX((p) => Math.max(0, Math.min(100, p - dx * 0.18)));
              }}
              onMouseUp={() => {
                draggingRef.current = false;
              }}
              onMouseLeave={() => {
                draggingRef.current = false;
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scene.image}
                alt={scene.label}
                draggable={false}
                className="h-full w-full object-cover transition-[object-position] duration-75"
                style={{ objectPosition: `${panX}% 50%` }}
              />
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#151236]/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                360° Drag View · {Math.round(panX * 3.6)}°
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {PANORAMA_SCENES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSceneIdx(idx);
                      setPanX(50);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      sceneIdx === idx
                        ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white"
                        : "border border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <Link
                href="/projects"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#151236] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#5b45ff]"
              >
                All Projects <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* 3. COMPARE PROJECTS MODAL */}
        {activeModal === "compare" && pA && pB && (
          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <Scale className="h-3.5 w-3.5" /> Side-by-Side Comparison
              </span>
              <h3 className="mt-1.5 text-xl font-extrabold text-[#151236] sm:text-2xl">
                Compare Top Projects
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <select
                value={compareLeft}
                onChange={(e) => setCompareLeft(Number(e.target.value))}
                className="h-10 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236]"
              >
                {projects.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={compareRight}
                onChange={(e) => setCompareRight(Number(e.target.value))}
                className="h-10 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236]"
              >
                {projects.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[pA, pB].map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-[#e3deff] bg-[#f8f7ff]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700&q=80"
                    }
                    alt={item.name}
                    className="h-36 w-full object-cover"
                  />
                  <div className="space-y-2 p-4 text-xs">
                    <h4 className="text-sm font-extrabold text-[#151236]">{item.name}</h4>
                    <div className="flex justify-between border-b border-[#e3deff] pb-1.5">
                      <span className="text-[#5f5d7a]">Price</span>
                      <span className="font-extrabold text-[#5b45ff]">
                        {item.priceFrom ? formatINR(Number(item.priceFrom)) : "On Request"}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-[#e3deff] pb-1.5">
                      <span className="text-[#5f5d7a]">Location</span>
                      <span className="font-bold text-[#151236]">
                        {item.location}, {item.city}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-[#e3deff] pb-1.5">
                      <span className="text-[#5f5d7a]">Configurations</span>
                      <span className="font-bold text-[#151236]">{item.bhk || "2 & 3 BHK"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5f5d7a]">Possession</span>
                      <span className="font-bold text-[#151236]">{item.possession || "2027"}</span>
                    </div>
                    <Link
                      href={`/launches/${item.slug}`}
                      onClick={onClose}
                      className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-[#151236] py-2 font-bold text-white hover:bg-[#5b45ff]"
                    >
                      View Project <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. EMI CALCULATOR MODAL */}
        {activeModal === "emi" && (
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <Calculator className="h-3.5 w-3.5" /> Home Loan Planner
              </span>
              <h3 className="mt-1.5 text-2xl font-extrabold text-[#151236]">
                Smart EMI Calculator
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-[#e3deff] bg-[#f8f7ff] p-4">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Loan Amount</span>
                    <span className="text-[#5b45ff] tabular-nums">{formatINR(loanAmt)}</span>
                  </div>
                  <input
                    type="range"
                    min={1500000}
                    max={50000000}
                    step={500000}
                    value={loanAmt}
                    onChange={(e) => setLoanAmt(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Interest Rate (% p.a.)</span>
                    <span className="text-[#5b45ff] tabular-nums">{rate}%</span>
                  </div>
                  <input
                    type="range"
                    min={6.5}
                    max={12}
                    step={0.1}
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Tenure (Years)</span>
                    <span className="text-[#5b45ff] tabular-nums">{tenure} yrs</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={tenure}
                    onChange={(e) => setTenure(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#151236] to-[#4338ca] p-5 text-white">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    Monthly EMI
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatINR(emi)}/mo</p>
                </div>
                <div className="mt-4 space-y-2 border-t border-white/15 pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-indigo-200">Principal Loan</span>
                    <span className="font-bold tabular-nums">{formatINR(loanAmt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-200">Total Interest</span>
                    <span className="font-bold text-amber-300 tabular-nums">
                      {formatINR(totalInterest)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(totalPayable)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. INVESTMENT ANALYZER MODAL */}
        {activeModal === "roi" && (
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <BarChart3 className="h-3.5 w-3.5" /> Investment Analyzer
              </span>
              <h3 className="mt-1.5 text-2xl font-extrabold text-[#151236]">
                Rental Yield &amp; 5-Year ROI Projector
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-[#e3deff] bg-[#f8f7ff] p-4">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Property Price</span>
                    <span className="text-[#5b45ff] tabular-nums">{formatINR(propPrice)}</span>
                  </div>
                  <input
                    type="range"
                    min={3000000}
                    max={50000000}
                    step={500000}
                    value={propPrice}
                    onChange={(e) => setPropPrice(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Expected Monthly Rent</span>
                    <span className="text-[#5b45ff] tabular-nums">{formatINR(monthlyRent)}</span>
                  </div>
                  <input
                    type="range"
                    min={12000}
                    max={250000}
                    step={2000}
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-[#151236]">
                    <span>Annual Appreciation (%)</span>
                    <span className="text-[#5b45ff] tabular-nums">{appreciation}% / yr</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={20}
                    step={0.5}
                    value={appreciation}
                    onChange={(e) => setAppreciation(Number(e.target.value))}
                    className="w-full accent-[#5b45ff]"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#151236] to-[#4338ca] p-5 text-white">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    Projected 5-Year Wealth Gain
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-emerald-300 tabular-nums">
                    +{formatINR(netGain5Yr)}
                  </p>
                </div>
                <div className="mt-4 space-y-2 border-t border-white/15 pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-indigo-200">Gross Rental Yield</span>
                    <span className="font-bold tabular-nums">{grossYield}% p.a.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-200">5-Yr Rental Income</span>
                    <span className="font-bold tabular-nums">{formatINR(annualRent * 5)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold">
                    <span>Projected Asset Value</span>
                    <span className="tabular-nums">{formatINR(projected5Yr)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
