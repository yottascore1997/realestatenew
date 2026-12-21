"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WHY_TRIYARDS_STEPS } from "@/lib/triyards-data";
import { CheckCircle2, Compass, ShieldCheck, KeyRound, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function WhyTriyards() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  const stepIcons = [Compass, Sparkles, ShieldCheck, KeyRound];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate the vertical progress line as user scrolls down the section
      gsap.fromTo(
        progressLineRef.current,
        { scaleY: 0, transformOrigin: "top" },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 60%",
            end: "bottom 80%",
            scrub: 1,
          },
        }
      );

      // Animate each step card as it enters view
      const cards = gsap.utils.toArray<HTMLElement>(".why-step-card");
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.2, y: 50, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            scrollTrigger: {
              trigger: card,
              start: "top 75%",
              end: "top 35%",
              scrub: 0.5,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="why-triyards"
      className="relative bg-[#0a0c10] py-28 sm:py-36 px-6 sm:px-8 lg:px-16 text-white overflow-hidden"
    >
      {/* Subtle Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20 sm:mb-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-300 mb-4">
            <span>The Advisory Protocol</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white">
            Why Triyards
          </h2>

          <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed">
            We replaced generic brokerage promises with a methodical, four-stage acquisition protocol designed exclusively for high-net-worth individuals.
          </p>
        </div>

        {/* Vertical Storytelling Journey */}
        <div className="relative">
          {/* Vertical Glowing Progress Line (Desktop) */}
          <div className="absolute left-8 sm:left-1/2 top-4 bottom-4 -translate-x-1/2 w-[2px] bg-white/10 hidden sm:block">
            <div
              ref={progressLineRef}
              className="w-full h-full bg-gradient-to-b from-amber-400 via-orange-400 to-amber-200"
            />
          </div>

          {/* Steps List */}
          <div className="space-y-16 sm:space-y-24">
            {WHY_TRIYARDS_STEPS.map((step, index) => {
              const Icon = stepIcons[index] || Compass;
              const isEven = index % 2 === 0;

              return (
                <div
                  key={step.step}
                  className={`why-step-card relative flex flex-col sm:flex-row items-center gap-8 sm:gap-16 ${
                    isEven ? "sm:flex-row-reverse" : ""
                  }`}
                >
                  {/* Step Card Box */}
                  <div className="w-full sm:w-1/2">
                    <div className="rounded-2xl border border-white/10 bg-[#0f141c]/90 backdrop-blur-xl p-8 sm:p-10 shadow-2xl transition-all duration-300 hover:border-amber-400/40">
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-400">
                          {step.step}
                        </span>
                        <div className="h-10 w-10 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-300">
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>

                      <span className="text-xs uppercase tracking-[0.25em] text-white/40 font-semibold block mb-1">
                        STAGE {step.step} {"//"} {step.title}
                      </span>

                      <h3 className="font-serif text-2xl sm:text-3xl text-white">
                        {step.headline}
                      </h3>

                      <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed">
                        {step.description}
                      </p>

                      <div className="mt-6 pt-6 border-t border-white/10 space-y-2.5">
                        {step.points.map((pt, i) => (
                          <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-white/80">
                            <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />
                            <span>{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Center Node Pin */}
                  <div className="hidden sm:flex relative z-10 h-14 w-14 rounded-full bg-[#07090e] border-2 border-amber-400 items-center justify-center text-amber-300 shadow-xl shadow-amber-500/20 shrink-0">
                    <span className="font-mono text-sm font-bold">{step.step}</span>
                  </div>

                  {/* Placeholder spacing for the other side */}
                  <div className="hidden sm:block w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
