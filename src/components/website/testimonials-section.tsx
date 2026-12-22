"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Star, Quote, MapPin, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type TestimonialItem = {
  id: string;
  name: string;
  role?: string | null;
  city: string;
  text: string;
  rating: number;
  image?: string | null;
  avatar?: string | null;
  featured?: boolean;
};

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=420&fit=crop&q=85",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=420&fit=crop&q=85",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=420&fit=crop&q=85",
];

const DEFAULT_AVATARS = [
  "https://i.pravatar.cc/120?img=12",
  "https://i.pravatar.cc/120?img=33",
  "https://i.pravatar.cc/120?img=47",
  "https://i.pravatar.cc/120?img=15",
  "https://i.pravatar.cc/120?img=28",
];

type TestimonialsSectionProps = {
  testimonials?: TestimonialItem[];
  reviewCount?: number;
  avgRating?: number;
};

export function TestimonialsSection({
  testimonials = [],
  reviewCount,
  avgRating = 4.8,
}: TestimonialsSectionProps) {
  const items = testimonials;
  const [start, setStart] = useState(0);

  if (items.length === 0) {
    return (
      <section className="relative overflow-hidden border-t border-[#e3deff] bg-[#f3f1ff] py-10 sm:py-12">
        <div className="w-full px-4 text-center sm:px-6 lg:px-10">
          <p className="eyebrow-orange justify-center">
            <Sparkles className="h-3.5 w-3.5" /> Testimonials
          </p>
          <h2 className="website-section-title mx-auto mt-2 max-w-2xl">
            Trusted by Thousands,{" "}
            <span className="website-section-title-accent">Loved for Our Service</span>
          </h2>
          <p className="mt-4 text-sm text-[#64627f]">
            No published testimonials in database yet. Publish client reviews in CRM or run{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-[#5b45ff]">npm run db:seed</code>.
          </p>
        </div>
      </section>
    );
  }

  const visibleCount = Math.min(3, items.length);
  const visible = Array.from({ length: visibleCount }, (_, o) => items[(start + o) % items.length]);
  const totalReviews = reviewCount ?? items.length;
  const displayRating = avgRating.toFixed(1);

  const go = (dir: -1 | 1) => setStart((s) => (s + dir + items.length) % items.length);

  return (
    <section className="relative overflow-hidden border-t border-[#e3deff] bg-[#f3f1ff] py-10 sm:py-12">
      <div
        className="pointer-events-none absolute right-8 top-6 hidden h-20 w-20 opacity-40 md:block"
        style={{
          backgroundImage: "radial-gradient(circle, #5b45ff44 1.5px, transparent 1.5px)",
          backgroundSize: "12px 12px",
        }}
      />

      <div className="relative w-full px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 text-center sm:mb-10"
        >
          <p className="eyebrow-orange justify-center">
            <Sparkles className="h-3.5 w-3.5" /> Testimonials
          </p>
          <h2 className="website-section-title mx-auto mt-2 max-w-2xl">
            Trusted by Thousands,{" "}
            <span className="website-section-title-accent">Loved for Our Service</span>
          </h2>
        </motion.div>

        {/* Carousel */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous testimonials"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d9d2ff] bg-[#151236] text-white shadow-lg transition-all hover:scale-105 hover:bg-[#5b45ff] sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visible.map((t, i) => {
              const isCenter = i === 1;
              const image = t.image || DEFAULT_IMAGES[i];
              const avatar = t.avatar || DEFAULT_AVATARS[i];
              return (
                <motion.article
                  key={`${t.id}-${start}-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className={cn(
                    "relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(26,21,70,0.05)] transition-all duration-300",
                    isCenter
                      ? "border-2 border-[#5b45ff] lg:-translate-y-2 lg:shadow-[0_16px_40px_rgba(91,69,255,0.16)]"
                      : "border border-[#ece9fc]",
                    i > 0 && "hidden sm:flex",
                    i === 2 && "hidden lg:flex"
                  )}
                >
                  <div className="relative h-36 overflow-hidden sm:h-40">
                    <img src={image} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <span className="absolute -bottom-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#6c4bff] to-[#4e35f3] text-white shadow-md ring-4 ring-white">
                      <Quote className="h-4 w-4 fill-current" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-5 pb-5 pt-6">
                    <div className="flex justify-center gap-0.5">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="mt-3 flex-1 text-center text-[13px] leading-relaxed text-[#64627f] sm:text-sm">
                      &ldquo;{t.text}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center gap-3 border-t border-[#f0edff] pt-4">
                      <img
                        src={avatar}
                        alt=""
                        className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#f4f1ff]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#151236]">{t.name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64627f]">
                          <span>{t.role || "Homeowner"}</span>
                          <span className="text-[#5b45ff]/50">·</span>
                          <MapPin className="h-3 w-3 text-[#5b45ff]" />
                          <span>{t.city}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next testimonials"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d9d2ff] bg-[#151236] text-white shadow-lg transition-all hover:scale-105 hover:bg-[#5b45ff] sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Clear Slide Indicator Dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStart(idx)}
              aria-label={`Show testimonial ${idx + 1}`}
              className={cn(
                "h-2 rounded-full transition-all",
                idx === start ? "w-8 bg-[#5b45ff]" : "w-2 bg-[#c7beff] hover:bg-[#5b45ff]/60"
              )}
            />
          ))}
        </div>

        {/* Summary bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-4 rounded-full border border-[#e7e2ff] bg-white px-5 py-3 shadow-[0_8px_24px_rgba(26,21,70,0.06)] sm:mt-10 sm:gap-5 sm:px-6"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#6c4bff] to-[#4e35f3] text-white shadow-sm">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <span className="text-xl font-bold text-[#151236]">{displayRating}/5</span>
          </div>
          <span className="hidden h-8 w-px bg-[#e7e2ff] sm:block" />
          <p className="text-center text-xs text-[#64627f] sm:text-sm">
            Based on <span className="font-semibold text-[#151236]">{totalReviews.toLocaleString("en-IN")}+</span> Verified Reviews
          </p>
          <span className="hidden h-8 w-px bg-[#e7e2ff] sm:block" />
          <div className="flex items-center">
            <div className="flex -space-x-2">
              {DEFAULT_AVATARS.slice(0, 4).map((src, i) => (
                <img key={i} src={src} alt="" className="h-8 w-8 rounded-full border-2 border-white object-cover" />
              ))}
            </div>
            <span className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#1a1546] text-[10px] font-bold text-[#c7bcff]">
              {(totalReviews / 1000).toFixed(1).replace(/\.0$/, "")}K+
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
