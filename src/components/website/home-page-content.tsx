"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Heart,
  ArrowRight,
  MapPin,
  Sparkles,
  CalendarCheck2,
  PhoneCall,
} from "lucide-react";
import { HeroSection } from "@/components/website/hero-section";
import { DiscoveryHubSection } from "@/components/website/discovery-hub-section";
import { SiteVisitModal } from "@/components/triyards-scroll/site-visit-modal";
import { BRAND_PHONE } from "@/lib/website/constants";
import { formatINR } from "@/lib/utils";
import { ExploreCitiesSection } from "@/components/website/explore-cities-section";
import { FeaturedLaunchesSection } from "@/components/website/featured-launches-section";
import { HotSellingProjectsSection } from "@/components/website/hot-selling-projects-section";
import { TrustedBuildersSection } from "@/components/website/trusted-builders-section";
import { AchievementStatsSection } from "@/components/website/achievement-stats-section";
import { TestimonialsSection, type TestimonialItem } from "@/components/website/testimonials-section";
import type { HeroSearchData } from "@/lib/website/get-hero-data";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

function SectionHeader({
  eyebrow,
  title,
  href,
  linkText,
}: {
  eyebrow: string;
  title: ReactNode;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
      <div>
        <p className="eyebrow-orange">
          <Sparkles className="h-3.5 w-3.5" /> {eyebrow}
        </p>
        <h2 className="website-section-title mt-1.5">{title}</h2>
      </div>
      {href && linkText && (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 rounded-full border border-[#e7e2ff] bg-white px-4 py-2 text-xs font-semibold text-[#151236] shadow-sm transition-all hover:border-[#5b45ff] hover:bg-[#f6f4ff] sm:text-sm"
        >
          {linkText}
          <ArrowRight className="h-4 w-4 text-[#5b45ff] transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

interface LaunchItem {
  id: string;
  slug?: string;
  name: string;
  location: string;
  city: string;
  image?: string | null;
  priceFrom?: number | null;
  priceTo?: number | null;
  builder?: string | null;
  bhk?: string | null;
  possession?: string | null;
  offer?: string | null;
  status?: string;
}

function slugFromName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

interface HomePageContentProps {
  heroData: HeroSearchData;
  projects: unknown[];
  properties: unknown[];
  launches: LaunchItem[];
  featuredLaunches: LaunchItem[];
  testimonials: TestimonialItem[];
  reviewCount?: number;
  avgRating?: number;
}

export function HomePageContent({
  heroData,
  launches,
  featuredLaunches,
  testimonials,
  reviewCount,
  avgRating,
}: HomePageContentProps) {
  const displayLaunches = launches.slice(0, 4).map((l) => ({
    id: l.id,
    slug: l.slug ?? slugFromName(l.name),
    name: l.name,
    location: l.location,
    city: l.city,
    priceFrom: l.priceFrom ?? null,
    bhk: l.bhk ?? null,
    possession: l.possession ?? null,
    image: l.image ?? null,
  }));

  const [siteVisitOpen, setSiteVisitOpen] = useState(false);

  return (
    <div className="bg-white">
      {/* 1. Signature Luxury Architectural Hero + Real-Time Search */}
      <HeroSection
        heroData={heroData}
        onBookVisit={() => setSiteVisitOpen(true)}
      />

      {/* 1.5 Quick Tools Strip + Locality Intelligence / 3D Experience / Compare Bento */}
      <DiscoveryHubSection projects={displayLaunches} />

      {/* 2. Newly Launched Projects — Rich Lavender Contrast Showcase */}
      <section id="exclusive-launches" className="border-y border-[#e3deff] bg-[#f3f1ff] py-10 sm:py-12">
        <div className="w-full px-4 sm:px-6 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <SectionHeader
              eyebrow="Exclusive Launches"
              title={
                <>
                  Newly <span className="website-section-title-accent">Launched</span> Residences
                </>
              }
              href="/launches"
              linkText="View All Properties"
            />
          </motion.div>

          {displayLaunches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#c7beff] bg-white/80 p-10 text-center">
              <p className="text-sm font-bold text-[#151236]">No launches found in database.</p>
              <p className="mt-1 text-xs text-[#5f5d7a]">
                Add launches in CRM or run <code className="rounded bg-[#f3f1ff] px-1.5 py-0.5 font-semibold text-[#5b45ff]">npm run db:seed</code> to populate listings.
              </p>
            </div>
          ) : (
            <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory scrollbar-hide sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {displayLaunches.map((l, i) => {
              const badgeStyle =
                i === 0
                  ? "bg-[#5b45ff] text-white"
                  : i === 1
                    ? "bg-emerald-500 text-white"
                    : i === 2
                      ? "bg-rose-500 text-white"
                      : "bg-amber-500 text-[#151236]";
              const badgeText =
                i === 0 ? "Featured" : i === 1 ? "New" : i === 2 ? "Hot Deal" : "Launching";

              return (
                <motion.div
                  key={l.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.5 }}
                  className="w-[min(82vw,320px)] shrink-0 snap-start sm:w-auto sm:shrink"
                >
                  <Link
                    href={`/launches/${l.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d9d2ff] bg-white shadow-[0_10px_30px_rgba(21,18,54,0.07)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#5b45ff] hover:shadow-[0_18px_44px_rgba(91,69,255,0.18)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={l.image || ""}
                        alt={l.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <span
                        className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-md ${badgeStyle}`}
                      >
                        {badgeText}
                      </span>
                      <button
                        type="button"
                        aria-label={`Save ${l.name}`}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#151236] shadow-sm transition-transform group-hover:scale-105 hover:text-rose-500"
                        onClick={(e) => e.preventDefault()}
                      >
                        <Heart className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <h3 className="text-base font-extrabold leading-snug text-[#151236] transition-colors group-hover:text-[#5b45ff] sm:text-lg">
                          {l.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#5f5d7a]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5b45ff]" />
                          <span className="line-clamp-1">
                            {l.location}, {l.city}
                          </span>
                        </p>
                        <p className="mt-2 text-xs font-semibold text-[#4f4b6e]">
                          {l.bhk} · Possession {l.possession}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#e9e6fa] pt-3">
                        <div>
                          <p className="text-base font-extrabold text-[#151236] tabular-nums">
                            {l.priceFrom ? `${formatINR(Number(l.priceFrom))}*` : "On Request"}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5b45ff]">
                            onwards
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-3.5 py-1.5 text-xs font-extrabold text-[#151236] shadow-sm shadow-[#FACC15]/30 transition-all group-hover:brightness-105">
                          View Details
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured New Launch Spotlight */}
      <FeaturedLaunchesSection
        launches={featuredLaunches}
        header={
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3deff] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4338ca] shadow-[0_2px_10px_rgba(91,69,255,0.07)]">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Editor&apos;s Pick
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-[2.35rem] leading-[1.15]">
                Featured <span className="website-section-title-accent">Spotlight</span> Launch
              </h2>
            </div>

            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0f172a] shadow-sm transition-all hover:border-[#5b45ff]/40 hover:bg-[#f8f7ff] sm:text-sm"
            >
              Browse All Projects
              <ArrowRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-[#5b45ff]" />
            </Link>
          </motion.div>
        }
      />

      {/* 4. Cities Bento Grid */}
      <ExploreCitiesSection />

      {/* 5. Hot Selling Projects Carousel */}
      <HotSellingProjectsSection />

      {/* 6. Trusted Builders Marquee */}
      <TrustedBuildersSection />

      {/* 7. Platform Achievements */}
      <AchievementStatsSection />

      {/* 8. Client Testimonials */}
      <TestimonialsSection
        testimonials={testimonials}
        reviewCount={reviewCount}
        avgRating={avgRating}
      />

      {/* 9. Ready to Find Your Dream Home CTA — Royal Violet Gradient Banner */}
      <section className="bg-white py-10 sm:py-12">
        <div className="w-full px-4 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#241c6b] via-[#4633c4] to-[#684dff] px-6 py-9 text-white shadow-[0_24px_64px_rgba(67,56,202,0.22)] sm:px-10 sm:py-11">
            <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md sm:flex">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                    Ready to Find Your Dream Home?
                  </h2>
                  <p className="mt-1.5 text-sm text-indigo-100/90">
                    Join thousands of happy families — schedule a site visit or video tour with zero buyer brokerage.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSiteVisitOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-6 py-3 text-sm font-extrabold text-[#151236] shadow-[0_10px_28px_rgba(250,204,21,0.4)] transition-all hover:brightness-105"
                >
                  <CalendarCheck2 className="h-4 w-4 text-[#151236]" />
                  Get Started
                </button>
                <a
                  href={`tel:${BRAND_PHONE.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#EAB308] px-5 py-3 text-sm font-extrabold text-[#151236] shadow-[0_10px_26px_rgba(250,204,21,0.35)] transition-all hover:brightness-105"
                >
                  <PhoneCall className="h-4 w-4 text-[#151236]" />
                  {BRAND_PHONE}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteVisitModal
        isOpen={siteVisitOpen}
        onClose={() => setSiteVisitOpen(false)}
      />
    </div>
  );
}
