"use client";

import React from "react";
import Link from "next/link";
import { TriyardsLogoSvg } from "@/components/website/triyards-logo-svg";
import { ArrowUp, ShieldCheck } from "lucide-react";

export function ScrollFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#05070a] text-white/70 border-t border-white/10 pt-16 pb-12 px-6 sm:px-8 lg:px-16 text-xs select-none">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-16 border-b border-white/10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/home" className="inline-block">
              <TriyardsLogoSvg theme="dark" variant="full" height={44} />
            </Link>
            <p className="text-white/60 max-w-sm leading-relaxed mt-3">
              Triyards Realty is an institutional-grade luxury real estate advisory firm specializing in prime residential enclaves, marquee penthouses, and high-yield commercial assets across Mumbai and MMR.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-amber-400/90 pt-2">
              <ShieldCheck className="h-4 w-4" />
              <span>MahaRERA Registered Advisory • A51900034821</span>
            </div>
          </div>

          {/* Locations Col */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
              Mumbai Offices
            </h4>
            <ul className="space-y-2 text-white/60">
              <li>Level 28, One World Centre, Lower Parel</li>
              <li>Platina Building, G-Block, BKC</li>
              <li>Pali Naka, Bandra West</li>
            </ul>
          </div>

          {/* Navigation Col */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
              Exploration
            </h4>
            <ul className="space-y-2">
              <li><a href="#hero" className="hover:text-amber-400 transition-colors">Hero Overview</a></li>
              <li><a href="#featured" className="hover:text-amber-400 transition-colors">Featured Residence</a></li>
              <li><a href="#categories" className="hover:text-amber-400 transition-colors">Categories</a></li>
              <li><a href="#locations" className="hover:text-amber-400 transition-colors">Location Radar</a></li>
              <li><a href="#investment" className="hover:text-amber-400 transition-colors">Capital Advisory</a></li>
              <li><a href="#collection" className="hover:text-amber-400 transition-colors">Curated Portfolio</a></li>
            </ul>
          </div>

          {/* Legal / Protocol */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
              Advisory Protocol
            </h4>
            <ul className="space-y-2 text-white/60">
              <li>Confidential Portfolio Audits</li>
              <li>White-Glove Legal Due Diligence</li>
              <li>Private Chauffeur Site Tours</li>
              <li>Generational Asset Management</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/40">
          <div>
            © {new Date().getFullYear()} Triyards Realty. All rights reserved. Designed for exceptional living.
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 text-white/70 hover:text-amber-400 transition-colors uppercase tracking-wider"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
