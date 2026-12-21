"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Phone } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface FinalCTAProps {
  onOpenSiteVisit: () => void;
}

export function FinalCTA({ onOpenSiteVisit }: FinalCTAProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Slow subtle parallax zoom on scroll
      gsap.fromTo(
        bgRef.current,
        { scale: 1.15 },
        {
          scale: 1.0,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative min-h-[90vh] w-full overflow-hidden bg-[#07090e] text-white flex items-center justify-center py-24 px-6 sm:px-8"
    >
      {/* Slow ambient architectural background image */}
      <div
        ref={bgRef}
        className="absolute inset-0 bg-cover bg-center will-change-transform opacity-40"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2400&q=85')",
        }}
      />

      {/* Atmospheric Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/60 to-[#07090e]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.08),transparent_70%)]" />

      {/* Clean Center Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-black/40 px-4 py-1.5 backdrop-blur-md mb-6">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-200">
            Next Chapter
          </span>
        </div>

        <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-tight text-white">
          Your next address
          <br />
          <span className="italic text-amber-100 font-normal">
            could be closer than you think.
          </span>
        </h2>

        <p className="mt-6 text-base sm:text-xl text-white/70 max-w-xl mx-auto font-light leading-relaxed">
          Connect directly with our Principal Advisors for a confidential, private consultation tailored to your capital and living objectives.
        </p>

        {/* Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <a
            href="#collection"
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-black transition-all hover:bg-amber-400 hover:shadow-xl hover:shadow-amber-400/25 active:scale-95"
          >
            <span>Explore Properties</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <button
            onClick={onOpenSiteVisit}
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-black/40 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-all hover:border-white hover:bg-white/10 active:scale-95"
          >
            <Phone className="h-4 w-4 text-amber-400" />
            <span>Talk to an Advisor</span>
          </button>
        </div>

        {/* Direct Contact Ribbon */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-8 text-xs text-white/60">
          <div className="flex items-center gap-2">
            <span>Direct Line:</span>
            <a href="tel:+919876543210" className="text-white hover:text-amber-400 font-medium">
              +91 98765 43210
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span>WhatsApp Private Desk:</span>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:underline font-medium"
            >
              Start Chat
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span>Corporate Desk:</span>
            <span className="text-white">Worli & BKC, Mumbai</span>
          </div>
        </div>
      </div>
    </section>
  );
}
