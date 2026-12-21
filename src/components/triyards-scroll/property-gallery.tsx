"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROPERTY_GALLERY_DATA } from "@/lib/triyards-data";

gsap.registerPlugin(ScrollTrigger);

export function PropertyGallery() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [currentIdx, setCurrentIdx] = useState(0);

  const galleryImages = PROPERTY_GALLERY_DATA.images;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const total = galleryImages.length;

      // Pin the gallery section and scrub scale & slide transitions
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${total * 950}`,
        pin: true,
        scrub: 1,
        onUpdate: (self) => {
          const idx = Math.min(total - 1, Math.floor(self.progress * total));
          setCurrentIdx(idx);
        },
      });

      // Scale animation: 100% -> 105% -> 110%
      galleryImages.forEach((_, index) => {
        const img = document.querySelector(`.gallery-img-${index}`);
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.0 },
            {
              scale: 1.12,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top top",
                end: `+=${total * 950}`,
                scrub: 1.2,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [galleryImages.length]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative h-screen w-full overflow-hidden bg-black text-white select-none flex items-center justify-center"
    >
      {/* Visual Moment Images Stack */}
      {galleryImages.map((item, index) => {
        const isActive = currentIdx === index;
        return (
          <div
            key={index}
            className={`gallery-img-${index} absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={item.src}
              alt={item.caption}
              className="h-full w-full object-cover will-change-transform"
            />
            {/* Dark Cinematic Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/60" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.1),rgba(0,0,0,0.75))]" />
          </div>
        );
      })}

      {/* Center Cinematic Typography */}
      <div className="relative z-20 max-w-4xl mx-auto px-6 text-center">
        <span className="text-xs uppercase tracking-[0.35em] text-amber-300/90 font-medium mb-4 block drop-shadow-md">
          The Architectural Horizon
        </span>

        <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-tight text-white drop-shadow-2xl">
          {PROPERTY_GALLERY_DATA.headline}
        </h2>

        <p className="mt-4 sm:mt-6 text-sm sm:text-lg text-white/80 max-w-xl mx-auto font-light leading-relaxed drop-shadow">
          {PROPERTY_GALLERY_DATA.subtext}
        </p>

        {/* Dynamic Caption & Progress Indicator */}
        <div className="mt-12 flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-md px-5 py-2 border border-white/15">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="text-xs text-white/90 font-medium">
              {galleryImages[currentIdx]?.caption}
            </span>
          </div>

          <div className="flex gap-2 mt-2">
            {galleryImages.map((_, i) => (
              <span
                key={i}
                className={`h-1 transition-all duration-300 rounded-full ${
                  currentIdx === i ? "w-8 bg-amber-400" : "w-3 bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
