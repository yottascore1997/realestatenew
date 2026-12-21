"use client";

import React, { useState } from "react";
import { PROPERTIES_LISTING } from "@/lib/triyards-data";
import { MapPin, Bed, Maximize2, Download } from "lucide-react";

interface PropertyListingProps {
  onOpenSiteVisit: (propertyTitle?: string) => void;
}

export function PropertyListing({ onOpenSiteVisit }: PropertyListingProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedBudget, setSelectedBudget] = useState<string>("All");

  const categories = ["All", "Residential", "Commercial", "Investment", "Penthouse"];
  const locations = ["All", "Worli Sea Face", "Bandra West", "BKC", "Powai", "Thane Platinum Corridor", "Alibaug"];
  const budgetRanges = [
    { label: "All Budgets", value: "All" },
    { label: "Under ₹10 Cr", value: "under10" },
    { label: "₹10 Cr — ₹25 Cr", value: "10to25" },
    { label: "Above ₹25 Cr", value: "above25" },
  ];

  const filteredProperties = PROPERTIES_LISTING.filter((item) => {
    // Filter by Category
    if (selectedCategory !== "All" && item.category !== selectedCategory) {
      return false;
    }
    // Filter by Location
    if (selectedLocation !== "All" && !item.location.includes(selectedLocation)) {
      return false;
    }
    // Filter by Budget
    if (selectedBudget === "under10" && item.rawPrice >= 100000000) return false;
    if (selectedBudget === "10to25" && (item.rawPrice < 100000000 || item.rawPrice > 250000000)) return false;
    if (selectedBudget === "above25" && item.rawPrice <= 250000000) return false;

    return true;
  });

  return (
    <section id="collection" className="relative bg-[#07090e] py-28 sm:py-36 px-6 sm:px-8 lg:px-16 text-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-300 mb-4">
            <span>Curated Portfolio</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white">
            Explore Properties
          </h2>

          <p className="mt-3 text-sm sm:text-base text-white/60">
            Hand-picked prime residences and high-alpha commercial assets verified through our institutional protocol.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="mb-12 rounded-2xl border border-white/10 bg-[#0f141c]/90 backdrop-blur-xl p-4 sm:p-6 shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#141a23] px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Categories" : c}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
                Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#141a23] px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === "All" ? "All Mumbai Corridors" : loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget Filter */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
                Budget
              </label>
              <select
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#141a23] px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {budgetRanges.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Properties Grid */}
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((property) => (
              <div
                key={property.id}
                className="group relative rounded-2xl border border-white/10 bg-[#0f141c] overflow-hidden flex flex-col justify-between hover:border-amber-400/50 transition-all duration-300 shadow-xl"
              >
                {/* Image Container */}
                <div className="relative h-64 w-full overflow-hidden">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                  {/* Badge */}
                  {property.badge && (
                    <span className="absolute top-4 left-4 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-amber-300 border border-white/15">
                      {property.badge}
                    </span>
                  )}

                  <span className="absolute bottom-4 left-4 font-mono text-xs text-white/80 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded">
                    {property.status}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-white/60 mb-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      <span>{property.location}, {property.city}</span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl text-white group-hover:text-amber-200 transition-colors">
                      {property.title}
                    </h3>

                    <p className="mt-2 text-xs sm:text-sm text-white/60 line-clamp-2">
                      {property.description}
                    </p>
                  </div>

                  {/* Specs Strip */}
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
                    <div className="flex items-center gap-1.5">
                      <Bed className="h-3.5 w-3.5 text-amber-400" />
                      <span>{property.bhk}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Maximize2 className="h-3.5 w-3.5 text-amber-400" />
                      <span>{property.area}</span>
                    </div>
                    <div className="font-serif font-bold text-sm text-white">
                      {property.price}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2">
                    <button
                      onClick={() => onOpenSiteVisit(property.title)}
                      className="flex-1 rounded-full bg-white py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-black hover:bg-amber-400 transition-colors"
                    >
                      Schedule Viewing
                    </button>
                    <button
                      onClick={() => onOpenSiteVisit(property.title)}
                      title="Request Floorplan & Brochure"
                      className="h-9 w-9 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-white hover:border-white transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-white/60">
            <p>No residences found matching your exact filter criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSelectedLocation("All");
                setSelectedBudget("All");
              }}
              className="mt-4 text-xs uppercase tracking-widest text-amber-400 underline"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
