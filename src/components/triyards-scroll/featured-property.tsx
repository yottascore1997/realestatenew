"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FEATURED_RESIDENCE_DATA } from "@/lib/triyards-data";
import { ArrowUpRight, CheckCircle, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface FeaturedPropertyProps {
  onOpenSiteVisit: () => void;
}

export function FeaturedProperty({ onOpenSiteVisit }: FeaturedPropertyProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const rooms = FEATURED_RESIDENCE_DATA.rooms;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const totalSteps = rooms.length;

      // Pin the section and scrub through the steps
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${totalSteps * 900}`,
        pin: true,
        scrub: 0.8,
        onUpdate: (self) => {
          // Calculate active step based on progress
          const progress = self.progress;
          const index = Math.min(
            totalSteps - 1,
            Math.floor(progress * totalSteps)
          );
          setActiveStep(index);
        },
      });

      // Animate the image layers based on active step
      rooms.forEach((_, idx) => {
        const imgEl = document.querySelector(`.featured-img-${idx}`);
        if (imgEl) {
          gsap.to(imgEl, {
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: `+=${totalSteps * 900}`,
              scrub: true,
            },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [rooms]);

  const activeRoom = rooms[activeStep] || rooms[0];

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="relative h-screen w-full overflow-hidden bg-[#07090e] text-white select-none"
    >
      <div
        ref={containerRef}
        className="relative h-full w-full flex flex-col lg:flex-row items-stretch"
      >
        {/* Left Side: Sticky Information & Narrative (45%) */}
        <div className="relative z-20 w-full lg:w-[46%] h-full flex flex-col justify-between p-6 sm:p-10 lg:p-16 bg-[#07090e]/95 lg:bg-[#07090e]/85 backdrop-blur-md border-r border-white/10">
          {/* Top Header */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-300">
              <Sparkles className="h-3 w-3" />
              <span>{FEATURED_RESIDENCE_DATA.tag}</span>
            </div>

            <h2 className="mt-4 font-serif text-3xl sm:text-5xl lg:text-6xl leading-tight text-white">
              {FEATURED_RESIDENCE_DATA.title}
            </h2>

            <p className="mt-2 text-sm uppercase tracking-[0.2em] text-white/60">
              {FEATURED_RESIDENCE_DATA.location} • <span className="text-amber-400">{FEATURED_RESIDENCE_DATA.price}</span>
            </p>
          </div>

          {/* Center: Dynamic Active Room Details */}
          <div className="my-6 lg:my-0 space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400 font-bold">
                STAGE {activeRoom.step} / 04
              </span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl text-white transition-all duration-300">
              {activeRoom.title}
            </h3>

            <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-lg transition-all duration-300">
              {activeRoom.description}
            </p>

            {/* Room Specs */}
            <div className="pt-2 flex flex-wrap gap-2">
              {activeRoom.specs.map((spec, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 border border-white/10"
                >
                  <CheckCircle className="h-3 w-3 text-amber-400" />
                  <span>{spec}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Bottom: Step Navigation & CTA */}
          <div className="space-y-6 pt-4 border-t border-white/10">
            {/* 01 -> 02 -> 03 -> 04 Indicators */}
            <div className="grid grid-cols-4 gap-2">
              {rooms.map((room, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={room.id}
                    onClick={() => setActiveStep(idx)}
                    className={`relative p-2.5 rounded-lg text-left transition-all duration-300 border ${
                      isActive
                        ? "bg-amber-400/15 border-amber-400/60 text-white"
                        : "bg-white/[0.03] border-white/10 text-white/40 hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="block font-mono text-xs font-bold text-amber-300">
                      {room.step}
                    </span>
                    <span className="block text-[11px] font-medium truncate mt-0.5">
                      {room.label}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={onOpenSiteVisit}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-black hover:bg-amber-400 transition-colors shadow-lg"
              >
                <span>Request Private Tour</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>

              <span className="hidden sm:inline text-[11px] text-white/40 uppercase tracking-widest">
                Scroll to explore spaces ↓
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Huge Property Image Showcase (54%) */}
        <div className="relative w-full lg:w-[54%] h-full overflow-hidden bg-black">
          {rooms.map((room, idx) => {
            const isVisible = activeStep === idx;
            return (
              <div
                key={room.id}
                className={`featured-img-${idx} absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isVisible ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <img
                  src={room.image}
                  alt={room.title}
                  className="h-full w-full object-cover will-change-transform"
                />
                {/* Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                {/* Floating Room Tag on Image */}
                <div className="absolute bottom-8 right-8 z-20 hidden sm:flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="text-xs uppercase tracking-widest text-white/90">
                    {room.step} • {room.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
