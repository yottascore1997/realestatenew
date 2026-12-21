"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND_STORY_DATA } from "@/lib/triyards-data";

gsap.registerPlugin(ScrollTrigger);

export function BrandStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headline1Ref = useRef<HTMLHeadingElement>(null);
  const headline2Ref = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLDivElement>(null);
  const lineIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Split words into spans or animate lines progressively
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 70%",
          end: "bottom 80%",
          scrub: 1,
        },
      });

      tl.fromTo(
        headline1Ref.current,
        { opacity: 0.15, y: 50, filter: "blur(4px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }
      )
        .fromTo(
          lineIndicatorRef.current,
          { scaleX: 0, transformOrigin: "left" },
          { scaleX: 1, duration: 0.8 },
          "-=0.4"
        )
        .fromTo(
          headline2Ref.current,
          { opacity: 0.15, y: 50, filter: "blur(4px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 },
          "-=0.3"
        )
        .fromTo(
          paragraphRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1 },
          "-=0.4"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="brand-story"
      className="relative min-h-[90vh] flex items-center justify-center bg-[#0a0c10] py-28 sm:py-36 px-6 sm:px-8 lg:px-16 overflow-hidden text-white"
    >
      {/* Subtle architectural ambient texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto w-full">
        {/* Subtle Section Tag */}
        <div className="flex items-center gap-3 mb-10">
          <span className="h-px w-8 bg-amber-400/80" />
          <span className="text-xs uppercase tracking-[0.3em] text-amber-400/90 font-medium">
            Brand Philosophy • Triyards Distinction
          </span>
        </div>

        {/* Large Statement Line 1 */}
        <h2
          ref={headline1Ref}
          className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.18] text-white/90 will-change-transform"
        >
          {BRAND_STORY_DATA.statement1}
        </h2>

        {/* Decorative Golden Thread */}
        <div
          ref={lineIndicatorRef}
          className="my-6 sm:my-8 h-[2px] w-32 sm:w-48 bg-gradient-to-r from-amber-400 via-orange-400 to-transparent"
        />

        {/* Large Statement Line 2 (The Hook) */}
        <h2
          ref={headline2Ref}
          className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.18] text-amber-200/95 italic will-change-transform"
        >
          {BRAND_STORY_DATA.statement2}
        </h2>

        {/* Narrative Paragraphs */}
        <div
          ref={paragraphRef}
          className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-white/10 text-white/70 text-base sm:text-lg leading-relaxed font-light"
        >
          <p>{BRAND_STORY_DATA.paragraph1}</p>
          <p>{BRAND_STORY_DATA.paragraph2}</p>
        </div>
      </div>
    </section>
  );
}
