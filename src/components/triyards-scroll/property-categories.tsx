"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { PROPERTY_CATEGORIES } from "@/lib/triyards-data";

gsap.registerPlugin(ScrollTrigger);

export function PropertyCategories() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const getScrollAmount = () => {
        return -(track.scrollWidth - window.innerWidth + 140);
      };

      gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${track.scrollWidth - window.innerWidth + 600}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="categories"
      className="relative h-screen w-full overflow-hidden bg-[#07090e] text-white select-none flex flex-col justify-center"
    >
      {/* Top Header Bar inside the pinned section */}
      <div className="absolute top-8 sm:top-12 left-6 sm:left-12 right-6 sm:right-12 z-20 flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-400">
            Portfolio Architecture
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl text-white mt-1">
            Property Categories
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-white/50">
          <span>Horizontal Motion</span>
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
        </div>
      </div>

      {/* Horizontal Cards Moving Track */}
      <div className="relative w-full overflow-visible pt-16 sm:pt-20">
        <div
          ref={trackRef}
          className="flex items-center gap-6 sm:gap-8 px-6 sm:px-12 w-max will-change-transform"
        >
          {PROPERTY_CATEGORIES.map((category, index) => (
            <div
              key={category.id}
              className="group relative h-[65vh] sm:h-[70vh] w-[82vw] sm:w-[520px] lg:w-[600px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#0f141c] shadow-2xl transition-all duration-500 hover:border-amber-400/60"
            >
              {/* Full-bleed background image with scale on hover */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                style={{
                  backgroundImage: `url('${category.image}')`,
                }}
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/40 to-black/30" />

              {/* Card Content Overlay */}
              <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 text-white">
                {/* Top: Category Number & Price Guidance */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
                    0{index + 1} {"//"} CATEGORY
                  </span>
                  <span className="rounded-full bg-black/60 backdrop-blur-md px-3.5 py-1 text-xs text-white/90 border border-white/10 font-mono">
                    {category.priceRange}
                  </span>
                </div>

                {/* Bottom: Title, Subtitle, Highlights & Action */}
                <div>
                  <h3 className="font-serif text-3xl sm:text-5xl font-normal text-white tracking-tight">
                    {category.title}
                  </h3>

                  <p className="mt-2 text-sm sm:text-base text-amber-200/90 font-medium">
                    {category.subtitle}
                  </p>

                  <p className="mt-1 text-xs sm:text-sm text-white/60">
                    {category.tagline}
                  </p>

                  {/* Highlights Tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {category.highlights.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] text-white/80 backdrop-blur-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Hover Arrow Action */}
                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="text-xs uppercase tracking-[0.2em] text-white/80 group-hover:text-amber-400 transition-colors">
                      Explore Collection
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-all group-hover:bg-amber-400 group-hover:translate-x-1 shadow-lg">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
