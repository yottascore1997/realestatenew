"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Phone,
  ChevronDown,
  Search,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Home,
  Tag,
  Building2,
  Store,
  Map as MapIcon,
  Landmark,
  Scale,
  Sofa,
  type LucideIcon,
} from "lucide-react";
import { WEBSITE_NAV, BRAND_PHONE, SERVICE_CATEGORIES } from "@/lib/website/constants";
import { BrandLogo } from "@/components/website/brand-logo";
import { ContactTrigger } from "@/components/website/contact-trigger";
import type { HeroSearchData } from "@/lib/website/get-hero-data";
import { cn } from "@/lib/utils";

const SERVICE_ICONS: Record<string, LucideIcon> = {
  Home,
  Tag,
  Building2,
  Store,
  Map: MapIcon,
  Landmark,
  Scale,
  Sofa,
};

function navBadge(label: string, stats: HeroSearchData["stats"]) {
  if (label === "New Projects" && stats.projectCount > 0) return stats.projectCount;
  if (label === "Buy" && stats.propertyCount > 0) return stats.propertyCount;
  return null;
}

type WebsiteHeaderProps = {
  stats?: HeroSearchData["stats"];
  className?: string;
};

export function WebsiteHeader({ stats, className }: WebsiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const displayStats = stats ?? { propertyCount: 0, projectCount: 0, launchCount: 0, cityCount: 0 };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-[#e3deff] bg-white/90 shadow-[0_8px_32px_rgba(21,18,54,0.06)] backdrop-blur-xl",
        className
      )}
    >
      {/* Top Micro Trust & Quick Access Bar */}
      <div className="hidden border-b border-white/10 bg-[#151236] text-[11px] font-medium text-[#d4ccff] sm:block">
        <div className="flex h-7 w-full items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Zero Buyer Brokerage
            </span>
            <span className="hidden text-white/30 md:inline">|</span>
            <span className="hidden items-center gap-1 text-[#d4ccff] md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a998ff]" />
              100% RERA-Verified Inventory · Direct Developer Allocation
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/localities" className="transition-colors hover:text-white">
              Locality Insights
            </Link>
            <span className="text-white/25">·</span>
            <Link href="/launches" className="text-[#FACC15] transition-colors hover:text-[#FDE047]">
              New Launches
            </Link>
            <span className="text-white/25">·</span>
            <Link href="/crm/login" className="font-semibold text-white/85 transition-colors hover:text-white">
              Partner CRM
            </Link>
          </div>
        </div>
      </div>

      {/* Main Luxury Glass Nav Bar */}
      <div className="relative flex h-[64px] w-full items-center justify-between gap-4 px-4 sm:h-[70px] sm:px-6 lg:px-10">
        {/* Left Brand Logo */}
        <BrandLogo href="/" height={44} variant="full" theme="dark" showTagline={false} />

        {/* Center Floating Pill Navigation Dock */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-[#e3deff] bg-[#f7f6ff] p-1 shadow-inner xl:flex"
          onMouseLeave={() => {
            setHoveredNav(null);
            setServicesOpen(false);
          }}
        >
          {WEBSITE_NAV.map((item) => {
            const badge = navBadge(item.label, displayStats);
            const isServices = item.label === "Services";
            const isActive =
              pathname === item.href &&
              item.label !== "Builders" &&
              item.label !== "Commercial";
            const highlighted = hoveredNav === item.label || isActive;

            if (isServices) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => {
                    setHoveredNav(item.label);
                    setServicesOpen(true);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setServicesOpen((o) => !o)}
                    className={cn(
                      "relative z-10 flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
                      highlighted || servicesOpen ? "text-[#151236]" : "text-[#52506d] hover:text-[#151236]"
                    )}
                  >
                    {(highlighted || servicesOpen) && (
                      <motion.span
                        layoutId="header-nav-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-[#d9d2ff]"
                      />
                    )}
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-[#5b45ff] transition-transform duration-200",
                        servicesOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {/* Interactive Services Mega Popover */}
                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="absolute right-0 top-full mt-3 w-[480px] rounded-3xl border border-[#d9d2ff] bg-white p-4 shadow-[0_24px_64px_rgba(21,18,54,0.18)]"
                      >
                        <div className="mb-3 flex items-center justify-between border-b border-[#f0edff] px-1 pb-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                            <Sparkles className="h-3.5 w-3.5" /> End-to-End Concierge Services
                          </span>
                          <span className="text-[10px] font-bold text-[#5f5d7a]">Zero Brokerage</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {SERVICE_CATEGORIES.map((srv) => {
                            const Icon = SERVICE_ICONS[srv.icon] ?? Home;
                            return (
                              <Link
                                key={srv.label}
                                href={srv.href}
                                onClick={() => setServicesOpen(false)}
                                className="group flex items-start gap-3 rounded-2xl border border-transparent p-2.5 transition-all hover:border-[#e3deff] hover:bg-[#f8f7ff]"
                              >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f1ff] text-[#5b45ff] transition-colors group-hover:bg-[#5b45ff] group-hover:text-white">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-extrabold text-[#151236] group-hover:text-[#5b45ff]">
                                    {srv.label}
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[#5f5d7a]">
                                    {srv.desc}
                                  </p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                onMouseEnter={() => {
                  setHoveredNav(item.label);
                  setServicesOpen(false);
                }}
                className={cn(
                  "relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
                  highlighted ? "text-[#151236]" : "text-[#52506d] hover:text-[#151236]"
                )}
              >
                {highlighted && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-[#d9d2ff]"
                  />
                )}
                {item.label}
                {badge !== null && (
                  <span className="rounded-full bg-[#e9e4ff] px-1.5 py-0.5 text-[10px] font-extrabold text-[#5b45ff]">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/properties"
            aria-label="Search properties"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3deff] bg-[#f8f7ff] text-[#151236] transition-all hover:border-[#5b45ff] hover:bg-white hover:text-[#5b45ff]"
          >
            <Search className="h-4 w-4" />
          </Link>

          <a
            href={`tel:${BRAND_PHONE.replace(/\s/g, "")}`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e3deff] bg-white px-4 text-xs font-bold text-[#151236] shadow-xs transition-all hover:border-[#5b45ff] hover:bg-[#f8f7ff] tabular-nums"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f3f1ff] text-[#5b45ff]">
              <Phone className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            {BRAND_PHONE}
          </a>

          <ContactTrigger>
            <motion.span
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(91,69,255,0.28)] transition-all hover:brightness-110 sm:text-[13px]"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.span>
          </ContactTrigger>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e3deff] bg-[#f8f7ff] text-[#151236] lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#e3deff] bg-white px-4 py-4 lg:hidden"
          >
            <div className="space-y-1">
              {WEBSITE_NAV.map((item) => {
                const badge = navBadge(item.label, displayStats);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-[#151236] transition-colors hover:bg-[#f8f7ff] hover:text-[#5b45ff]"
                  >
                    <span>{item.label}</span>
                    {badge !== null && (
                      <span className="rounded-full bg-[#f3f1ff] px-2 py-0.5 text-[11px] font-extrabold text-[#5b45ff]">
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-[#f0edff] pt-3">
              <a
                href={`tel:${BRAND_PHONE.replace(/\s/g, "")}`}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#e3deff] bg-[#f8f7ff] py-2.5 text-xs font-extrabold text-[#151236]"
              >
                <Phone className="h-3.5 w-3.5 text-[#5b45ff]" />
                {BRAND_PHONE}
              </a>
              <ContactTrigger
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2.5 text-sm font-extrabold text-white shadow-md"
              >
                Get Started
              </ContactTrigger>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
