"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INVESTMENT_METRICS } from "@/lib/triyards-data";
import { TrendingUp, ShieldCheck, PieChart, Layers, ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface InvestmentSectionProps {
  onOpenSiteVisit: () => void;
}

export function InvestmentSection({ onOpenSiteVisit }: InvestmentSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState({
    transacted: 0,
    annualReturn: 0,
    titleRate: 0,
    families: 0,
  });

  const pillarIcons = [Layers, TrendingUp, PieChart, ShieldCheck];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Trigger counter animation on scroll into view
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 70%",
        onEnter: () => {
          const targets = {
            transacted: 0,
            annualReturn: 0,
            titleRate: 0,
            families: 0,
          };

          gsap.to(targets, {
            transacted: 2400,
            annualReturn: 14.8,
            titleRate: 100,
            families: 480,
            duration: 2,
            ease: "power2.out",
            onUpdate: () => {
              setCounts({
                transacted: Math.floor(targets.transacted),
                annualReturn: Number(targets.annualReturn.toFixed(1)),
                titleRate: Math.floor(targets.titleRate),
                families: Math.floor(targets.families),
              });
            },
          });
        },
      });

      // Animate pillars stagger
      gsap.fromTo(
        ".invest-pillar-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 65%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="investment"
      className="relative bg-[#07090e] py-28 sm:py-36 px-6 sm:px-8 lg:px-16 text-white overflow-hidden border-t border-b border-white/10"
    >
      {/* Subtle Golden Ambient Gradients */}
      <div className="absolute top-0 right-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-orange-600/10 blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 sm:mb-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-300 mb-4">
              <span>Capital Advisory</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white">
              {INVESTMENT_METRICS.title}
            </h2>

            <p className="mt-3 text-base sm:text-lg text-white/70 max-w-xl font-light">
              {INVESTMENT_METRICS.subtitle}
            </p>
          </div>

          <button
            onClick={onOpenSiteVisit}
            className="self-start lg:self-end inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black hover:bg-amber-300 transition-colors shadow-lg shadow-amber-400/20"
          >
            <span>Request Investment Prospectus</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Investment Pillars: 01 Location, 02 Connectivity, 03 Demand, 04 Potential */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INVESTMENT_METRICS.pillars.map((pillar, idx) => {
            const Icon = pillarIcons[idx] || Layers;
            return (
              <div
                key={pillar.number}
                className="invest-pillar-card rounded-2xl border border-white/10 bg-[#0d1219]/90 backdrop-blur-xl p-6 sm:p-8 flex flex-col justify-between hover:border-amber-400/50 transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-2xl font-bold text-amber-400">
                      {pillar.number}
                    </span>
                    <div className="h-10 w-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-amber-300 group-hover:scale-110 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <h3 className="font-serif text-2xl text-white">
                    {pillar.name}
                  </h3>

                  <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40 uppercase tracking-widest">
                  <span>Pillar {pillar.number}</span>
                  <span className="text-amber-400 font-mono">Verified</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Animated Numerical Metrics Banner */}
        <div className="mt-16 sm:mt-20 rounded-2xl border border-white/10 bg-gradient-to-r from-white/[0.03] via-white/[0.06] to-white/[0.02] p-8 sm:p-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {/* Stat 1 */}
            <div className="pt-4 sm:pt-0 sm:px-6 first:px-0">
              <span className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white block">
                ₹{counts.transacted.toLocaleString("en-IN")} Cr+
              </span>
              <span className="mt-2 block text-xs uppercase tracking-[0.2em] text-amber-300 font-medium">
                Portfolio Transacted
              </span>
            </div>

            {/* Stat 2 */}
            <div className="pt-4 sm:pt-0 sm:px-6">
              <span className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white block">
                {counts.annualReturn}%
              </span>
              <span className="mt-2 block text-xs uppercase tracking-[0.2em] text-amber-300 font-medium">
                Avg Annual Appreciation
              </span>
            </div>

            {/* Stat 3 */}
            <div className="pt-4 sm:pt-0 sm:px-6">
              <span className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white block">
                {counts.titleRate}%
              </span>
              <span className="mt-2 block text-xs uppercase tracking-[0.2em] text-amber-300 font-medium">
                Clear Title Diligence
              </span>
            </div>

            {/* Stat 4 */}
            <div className="pt-4 sm:pt-0 sm:px-6">
              <span className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white block">
                {counts.families}+
              </span>
              <span className="mt-2 block text-xs uppercase tracking-[0.2em] text-amber-300 font-medium">
                Ultra-HNI Families Advised
              </span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 text-center text-[11px] text-white/40">
            * Past performance metrics based on verified historical transactions across South Mumbai, BKC, and Western Suburbs. All offerings RERA compliant.
          </div>
        </div>
      </div>
    </section>
  );
}
