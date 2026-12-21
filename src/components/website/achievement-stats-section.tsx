"use client";

import { motion } from "framer-motion";
import { Building2, HardHat, MapPin, Users, Sparkles, type LucideIcon } from "lucide-react";
import { PLATFORM_STATS } from "@/lib/website/constants";

const ICON_MAP: Record<string, LucideIcon> = { Building2, HardHat, MapPin, Users };

function SkylineSilhouette() {
  return (
    <svg viewBox="0 0 120 28" className="h-full w-full" preserveAspectRatio="none" aria-hidden>
      <path
        fill="currentColor"
        d="M0 28V18h8v-6h6v6h4V8h5v10h6V14h8v14h5V10h4v8h6v10h5V16h7v12h4V20h6v8h5V12h8v16h4V22h6v6H0z"
        opacity="0.16"
      />
    </svg>
  );
}

export function AchievementStatsSection() {
  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#e4dfff] bg-gradient-to-r from-[#1a1546] via-[#36279c] to-[#5b45ff] p-6 shadow-[0_24px_64px_rgba(30,27,75,0.16)] sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
            {/* Left narrative */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:w-[36%] lg:shrink-0"
            >
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#c7bcff]">
                <Sparkles className="h-3.5 w-3.5" /> Our Track Record
              </p>

              <h2 className="mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                Building Trust.{" "}
                <span className="text-[#c7bcff]">Delivering Legacy.</span>
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-indigo-100/90">
                Numbers backed by RERA due diligence, transparent developer alliances, and{" "}
                <span className="font-semibold text-white">zero brokerage</span> guidance.
              </p>

              <div className="mt-4 h-0.5 w-14 rounded-full bg-[#a998ff]" />
            </motion.div>

            {/* Unified lavender glass stat grid */}
            <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {PLATFORM_STATS.map(({ value, label, icon }, i) => {
                const Icon = ICON_MAP[icon] ?? Building2;
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.45 }}
                    className="relative flex min-h-[156px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 px-3 py-5 text-center backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white/15"
                  >
                    <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <p className="relative z-10 mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      {value}
                    </p>
                    <p className="relative z-10 mt-1 text-[11px] font-medium leading-snug text-indigo-100 sm:text-xs">
                      {label}
                    </p>
                    <div className="absolute inset-x-0 bottom-0 h-8 text-white/40">
                      <SkylineSilhouette />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
