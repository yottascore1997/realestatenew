"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, TrendingUp, Navigation, ArrowRight } from "lucide-react";
import { LOCATION_EXPERIENCE } from "@/lib/triyards-data";

gsap.registerPlugin(ScrollTrigger);

export function LocationExperience() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const locations = LOCATION_EXPERIENCE;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const total = locations.length;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${total * 700}`,
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const idx = Math.min(total - 1, Math.floor(self.progress * total));
          setActiveIndex(idx);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [locations.length]);

  const activeLoc = locations[activeIndex] || locations[0];

  return (
    <section
      ref={sectionRef}
      id="locations"
      className="relative h-screen w-full overflow-hidden bg-[#07090e] text-white select-none flex flex-col justify-between p-6 sm:p-10 lg:p-14"
    >
      {/* Background Architectural Grid / Radar Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.06),transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none opacity-40" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-400">
            Geographical Intelligence
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl text-white mt-1">
            Location Experience
          </h2>
        </div>

        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-white/50">
          <span className="hidden sm:inline">Interactive Territory Radar</span>
          <span className="font-mono text-amber-300 font-bold">
            0{activeIndex + 1} / 0{locations.length}
          </span>
        </div>
      </div>

      {/* Main Center: Interactive Map Canvas & Dynamic Preview */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
        {/* Left / Center Map Display (7 cols) */}
        <div className="lg:col-span-7 relative h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl border border-white/10 bg-[#0c1017]/80 backdrop-blur-md overflow-hidden flex items-center justify-center">
          {/* Radar Circles */}
          <div className="absolute h-72 w-72 sm:h-96 sm:w-96 rounded-full border border-white/10 animate-pulse" />
          <div className="absolute h-48 w-48 sm:h-64 sm:w-64 rounded-full border border-amber-400/20" />
          <div className="absolute h-24 w-24 rounded-full border border-amber-400/40" />

          {/* Central Anchor: MUMBAI */}
          <div className="relative z-10 flex flex-col items-center justify-center p-4 rounded-full bg-black/80 border border-amber-400/60 shadow-xl shadow-amber-500/10">
            <span className="h-3 w-3 rounded-full bg-amber-400 animate-ping absolute" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="mt-2 font-serif text-sm sm:text-base font-bold tracking-[0.25em] text-white">
              MUMBAI
            </span>
            <span className="text-[9px] uppercase tracking-widest text-amber-300/80 font-mono">
              18.92° N, 72.83° E
            </span>
          </div>

          {/* Surrounding Nodes positioned radially */}
          {locations.map((loc, index) => {
            const isSelected = activeIndex === index;
            // Radial layout angles
            const angle = (index / locations.length) * 2 * Math.PI - Math.PI / 2;
            const radius = 145; // pixel distance on medium+ screens
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <button
                key={loc.id}
                onClick={() => setActiveIndex(index)}
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                }}
                className={`absolute z-20 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                  isSelected
                    ? "bg-amber-400 text-black font-bold scale-110 shadow-lg shadow-amber-400/30 ring-2 ring-white"
                    : "bg-black/70 border border-white/20 text-white/70 hover:text-white hover:border-white/50"
                }`}
              >
                <MapPin className={`h-3.5 w-3.5 ${isSelected ? "text-black" : "text-amber-400"}`} />
                <span>{loc.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right Dynamic Card: Property & Territory Details (5 cols) */}
        <div className="lg:col-span-5 h-full flex flex-col justify-center">
          <div className="rounded-2xl border border-white/15 bg-[#0f141c]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            {/* Background thumbnail image with subtle reveal */}
            <div
              className="h-44 sm:h-52 w-full rounded-xl bg-cover bg-center overflow-hidden mb-6 relative border border-white/10"
              style={{
                backgroundImage: `url('${activeLoc.image}')`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                <span className="rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-mono text-amber-300 border border-white/10">
                  {activeLoc.propertiesCount} Curated Residences
                </span>
                <span className="rounded-full bg-emerald-500/20 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {activeLoc.capitalGrowth}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-amber-400 font-semibold">
                {activeLoc.tag}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                {activeLoc.name}
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed">
                {activeLoc.description}
              </p>

              <div className="mt-5 rounded-lg bg-white/[0.04] p-3 border border-white/10 flex items-center gap-2.5 text-xs text-white/80">
                <Navigation className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{activeLoc.connectivity}</span>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-white/10">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300 hover:text-white transition-colors"
                >
                  <span>View {activeLoc.name} Enclaves</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>

                <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
                  Scroll for next hub ↓
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Step Indicator Bar */}
      <div className="relative z-10 hidden sm:flex items-center justify-between pt-2 border-t border-white/10 text-xs text-white/50">
        <div className="flex gap-4">
          {locations.map((loc, idx) => (
            <button
              key={loc.id}
              onClick={() => setActiveIndex(idx)}
              className={`transition-colors ${
                activeIndex === idx ? "text-amber-400 font-bold" : "hover:text-white"
              }`}
            >
              {loc.name}
            </button>
          ))}
        </div>
        <span className="text-[11px] uppercase tracking-widest">
          Continuous Radial Synchronization
        </span>
      </div>
    </section>
  );
}
