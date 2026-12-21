"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowUpRight,
  Video,
  Sparkles,
} from "lucide-react";
import { HERO_DATA } from "@/lib/triyards-data";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onOpenSiteVisit: () => void;
  exploreHref?: string;
}

interface TourScene {
  step: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

const TOUR_SCENES: TourScene[] = [
  {
    step: "01",
    tag: "AERIAL DRONE SKYLINE",
    title: "Sculpted Skyline Presence",
    subtitle: "Twin 62-Storey Glass Towers",
    description:
      "Hovering above the Arabian Sea horizon, architectural curves sculpted to maximize 270-degree oceanic vistas.",
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2400&q=85",
  },
  {
    step: "02",
    tag: "PORTE-COCHÈRE & ARRIVAL",
    title: "Grand Private Arrival",
    subtitle: "Water Cascades & Valet Drop-off",
    description:
      "A tree-lined private driveway leading into a tranquil porte-cochère with cascading reflection pools and 24/7 valet security.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=85",
  },
  {
    step: "03",
    tag: "GRAND MARBLE LOBBY",
    title: "Triple-Height Atrium",
    subtitle: "Italian Statuario & Private Concierge",
    description:
      "18-foot soaring ceilings bathed in natural light, curated art installations, and dedicated private elevator vestibules.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2400&q=85",
  },
  {
    step: "04",
    tag: "SKY VILLA LIVING SUITE",
    title: "Panoramic Sunset Living",
    subtitle: "14ft Clear Ceilings & Sea Balconies",
    description:
      "Expansive double-height living spaces where golden hour sunlight cascades across hand-crafted Italian marble floors.",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85",
  },
  {
    step: "05",
    tag: "HORIZON DECK & AMENITIES",
    title: "Private Horizon Cantilever",
    subtitle: "Level 50 Sky Pool & Sommelier Lounge",
    description:
      "Swim above the clouds in Mumbai's highest infinity pool with seamless sea views and a private members-only observatory.",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2400&q=85",
  },
];

export function Hero({ onOpenSiteVisit, exploreHref = "#collection" }: HeroProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const totalScenes = TOUR_SCENES.length;

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. PIN THE HERO SECTION SO SCROLLING ADVANCES 01 -> 02 -> 03 -> 04 -> 05
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${totalScenes * 650}`,
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          setScrollProgress(progress);

          const index = Math.min(
            totalScenes - 1,
            Math.floor(progress * totalScenes)
          );
          setActiveStep(index);

          if (videoRef.current && videoRef.current.duration) {
            videoRef.current.currentTime = progress * videoRef.current.duration;
          }
        },
      });

      // Subtle scale zoom-out on background scenes
      TOUR_SCENES.forEach((_, idx) => {
        const el = document.querySelector(`.hero-scene-img-${idx}`);
        if (el) {
          gsap.fromTo(
            el,
            { scale: 1.12 },
            {
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top top",
                end: `+=${totalScenes * 650}`,
                scrub: true,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [totalScenes]);

  const currentScene = TOUR_SCENES[activeStep] || TOUR_SCENES[0];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen sm:h-screen w-full overflow-hidden bg-[#05070a] text-white select-none flex flex-col justify-between"
    >
      {/* 🎥 Background Video & Synchronized 5-Scene Image Layers (z-0) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Background video layer */}
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          poster={TOUR_SCENES[0].image}
          className="absolute inset-0 h-full w-full object-cover opacity-80 pointer-events-none"
        >
          <source src="/videos/triyards-building-tour.mp4" type="video/mp4" />
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-building-at-sunset-41484-large.mp4"
            type="video/mp4"
          />
        </video>

        {/* 5 Distinct Architectural Scenes (z-0 to z-1) */}
        {TOUR_SCENES.map((scene, idx) => {
          const isActive = activeStep === idx;
          return (
            <div
              key={scene.step}
              className={`hero-scene-img-${idx} absolute inset-0 transition-opacity duration-700 ease-out will-change-transform ${
                isActive ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <div
                className="h-full w-full bg-cover bg-center sm:bg-[center_right]"
                style={{
                  backgroundImage: `url('${scene.image}')`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Directional scrim: Left side dark for text readability, Right side 100% clear for vivid building view */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#05070a] via-[#05070a]/85 via-40% sm:via-50% to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-32 z-10 bg-gradient-to-b from-[#05070a]/80 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-36 z-10 bg-gradient-to-t from-[#05070a]/90 via-[#05070a]/30 to-transparent pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[450px] h-[450px] z-10 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Floating Tour Badge (z-20) */}
      <div className="relative z-20 pt-20 sm:pt-24 px-5 sm:px-12 flex items-center justify-between">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/50 bg-[#0b0f17]/95 px-4 py-1.5 backdrop-blur-xl shadow-xl">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse shadow-sm shadow-amber-400" />
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
            {HERO_DATA.superTitle}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-3 rounded-full bg-[#0b0f17]/95 backdrop-blur-xl px-4 py-1.5 border border-white/20 shadow-xl">
          <Video className="h-4 w-4 text-amber-400" />
          <span className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
            Scroll-Controlled Building Tour
          </span>
          <span className="font-mono text-xs text-amber-400 font-bold ml-1 bg-amber-400/20 px-2 py-0.5 rounded">
            {currentScene.step} / 05
          </span>
        </div>
      </div>

      {/* Main Content Area (z-20) — 100% Crisp, High-Contrast Typography */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-12 my-auto py-6">
        <div className="max-w-3xl">
          {/* Active Scene Stage Pill */}
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/25 border border-amber-400/70 px-4 py-1 text-xs font-mono font-bold text-amber-300 mb-3 sm:mb-4 shadow-lg shadow-amber-500/10 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>STAGE {currentScene.step} {"//"} {currentScene.tag}</span>
          </div>

          {/* Main Headline with Heavy Text Shadow */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.08] tracking-tight text-white font-bold drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
            {HERO_DATA.titleLine1}
            <br />
            <span className="italic font-medium text-amber-200 drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              {HERO_DATA.titleLine2}
            </span>
          </h1>

          {/* Dynamic Scene Headline & Description Card */}
          <div className="mt-4 sm:mt-6 p-4 sm:p-6 rounded-2xl bg-[#0b0f17]/95 backdrop-blur-2xl border border-white/20 max-w-2xl transition-all duration-500 shadow-2xl shadow-black/90">
            <div className="flex flex-wrap items-center justify-between gap-2 text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-wider mb-2">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {currentScene.title}
              </span>
              <span className="font-mono text-white bg-white/15 px-2.5 py-0.5 rounded text-xs font-semibold">
                {currentScene.subtitle}
              </span>
            </div>
            <p className="text-xs sm:text-sm md:text-base text-white/95 font-normal leading-relaxed">
              {currentScene.description}
            </p>
          </div>

          {/* High-Contrast Action Buttons */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-5">
            <a
              href={exploreHref}
              className="group inline-flex items-center gap-2.5 rounded-full bg-amber-400 px-7 sm:px-8 py-3.5 sm:py-4 text-xs font-bold uppercase tracking-[0.2em] text-black transition-all hover:bg-white hover:shadow-2xl hover:shadow-amber-400/40 active:scale-95 shadow-xl"
            >
              <span>{HERO_DATA.ctaPrimary}</span>
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>

            <button
              onClick={onOpenSiteVisit}
              className="group inline-flex items-center gap-2.5 rounded-full border-2 border-white bg-black/85 px-7 sm:px-8 py-3.5 sm:py-4 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-all hover:bg-white hover:text-black hover:border-white active:scale-95 shadow-xl"
            >
              <span>{HERO_DATA.ctaSecondary}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Tour HUD Bar (z-20) with Solid Dark Background */}
      <div className="relative z-20 pb-6 sm:pb-8 px-5 sm:px-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 rounded-2xl bg-[#0b0f17]/95 backdrop-blur-2xl border border-white/20 p-3.5 sm:p-4 sm:px-6 shadow-2xl shadow-black/90">
          {/* Left: Prompt */}
          <div className="flex items-center gap-3">
            <div className="w-5 h-7 sm:h-8 rounded-full border-2 border-amber-400/80 flex items-start justify-center p-1 bg-black/50">
              <div className="w-1.5 h-2 sm:h-2.5 bg-amber-400 rounded-full animate-bounce" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] sm:text-xs tracking-[0.25em] text-white uppercase font-bold">
                Scroll To Explore Tour
              </span>
              <span className="text-[10px] text-amber-200/80 font-medium">
                Rotate mouse wheel to advance camera view ↓
              </span>
            </div>
          </div>

          {/* Center: 5 Interactive Tour Stage Buttons (01 -> 02 -> 03 -> 04 -> 05) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {TOUR_SCENES.map((scene, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={scene.step}
                  onClick={() => setActiveStep(idx)}
                  className={`relative px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs font-mono font-bold transition-all duration-300 flex items-center gap-1.5 border ${
                    isActive
                      ? "bg-amber-400 text-black border-amber-400 shadow-xl shadow-amber-400/30 scale-105"
                      : "bg-[#131924] border-white/20 text-white/90 hover:text-white hover:border-amber-400/60"
                  }`}
                >
                  <span>{scene.step}</span>
                  <span className="hidden md:inline text-[10px] uppercase font-sans font-semibold">
                    {scene.tag.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Scroll Progress Percentage */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-white font-mono">
            <span className="text-white/70 font-bold">TOUR PROGRESS</span>
            <div className="w-20 sm:w-24 h-2 rounded-full bg-white/20 overflow-hidden border border-white/10">
              <div
                className="h-full bg-amber-400 transition-all duration-150 shadow-sm shadow-amber-400"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
            <span className="text-amber-300 font-bold text-sm min-w-[36px]">
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
