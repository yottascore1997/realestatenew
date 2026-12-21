"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone, ArrowUpRight } from "lucide-react";
import { TriyardsLogoSvg } from "@/components/website/triyards-logo-svg";

interface ScrollNavbarProps {
  onOpenSiteVisit: () => void;
}

export function ScrollNavbar({ onOpenSiteVisit }: ScrollNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Residences", href: "#featured" },
    { label: "Categories", href: "#categories" },
    { label: "Locations", href: "#locations" },
    { label: "Why Triyards", href: "#why-triyards" },
    { label: "Investment", href: "#investment" },
    { label: "Collection", href: "#collection" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-[#0b0e14]/90 backdrop-blur-xl border-b border-white/10 py-3 shadow-2xl"
            : "bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/home" className="group flex items-center gap-3">
            <TriyardsLogoSvg theme="dark" variant="compact" height={40} />
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-xs uppercase tracking-[0.2em] text-white/70 hover:text-amber-400 transition-colors duration-200"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center gap-4">
            <a
              href="tel:+919876543210"
              className="flex items-center gap-2 text-xs text-white/80 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden xl:inline tracking-wider">+91 98765 43210</span>
            </a>

            <button
              onClick={onOpenSiteVisit}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-black transition-all hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-400/20"
            >
              <span>Book Site Visit</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-3">
            <button
              onClick={onOpenSiteVisit}
              className="rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-black sm:hidden"
            >
              Visit
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white/80 hover:text-white"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#0b0e14]/98 backdrop-blur-2xl flex flex-col justify-between pt-24 pb-8 px-6 lg:hidden">
          <div className="space-y-6">
            <p className="text-[11px] uppercase tracking-[0.3em] text-amber-400 font-medium">
              Navigation
            </p>
            <nav className="flex flex-col space-y-4">
              {navLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-serif text-2xl text-white/90 hover:text-amber-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="space-y-4 pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 text-sm text-white/70">
              <Phone className="h-4 w-4 text-amber-400" />
              <span>+91 98765 43210</span>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSiteVisit();
              }}
              className="w-full rounded-full bg-amber-400 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.2em] text-black shadow-lg"
            >
              Book a Site Visit
            </button>
          </div>
        </div>
      )}
    </>
  );
}
