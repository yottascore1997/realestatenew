"use client";

import React, { useState } from "react";
import { SmoothScrollProvider } from "./smooth-scroll-provider";
import { ScrollNavbar } from "./scroll-navbar";
import { Hero } from "./hero";
import { BrandStory } from "./brand-story";
import { FeaturedProperty } from "./featured-property";
import { PropertyCategories } from "./property-categories";
import { LocationExperience } from "./location-experience";
import { WhyTriyards } from "./why-triyards";
import { PropertyGallery } from "./property-gallery";
import { InvestmentSection } from "./investment-section";
import { PropertyListing } from "./property-listing";
import { FinalCTA } from "./final-cta";
import { ScrollFooter } from "./scroll-footer";
import { SiteVisitModal } from "./site-visit-modal";

export function TriyardsScrollHomepage() {
  const [isSiteVisitOpen, setIsSiteVisitOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("The Lumina Skyvillas");

  const handleOpenSiteVisit = (propertyName?: string) => {
    if (propertyName) {
      setSelectedProperty(propertyName);
    }
    setIsSiteVisitOpen(true);
  };

  const handleCloseSiteVisit = () => {
    setIsSiteVisitOpen(false);
  };

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen bg-[#07090e] text-white selection:bg-amber-400 selection:text-black font-sans">
        {/* Floating Luxury Navbar */}
        <ScrollNavbar onOpenSiteVisit={() => handleOpenSiteVisit()} />

        {/* 1. Hero Section */}
        <Hero onOpenSiteVisit={() => handleOpenSiteVisit()} />

        {/* 2. Brand Story Reveal */}
        <BrandStory />

        {/* 3. Featured Property - Sticky Showcase */}
        <FeaturedProperty onOpenSiteVisit={() => handleOpenSiteVisit("The Lumina Skyvillas")} />

        {/* 4. Property Categories - Horizontal Motion */}
        <PropertyCategories />

        {/* 5. Location Experience - Interactive Radar */}
        <LocationExperience />

        {/* 6. Why Triyards - Visual Storytelling (01 -> 02 -> 03 -> 04) */}
        <WhyTriyards />

        {/* 7. Property Gallery - Big Visual Moment (100% -> 105% -> 110%) */}
        <PropertyGallery />

        {/* 8. Investment Section - Dark Contrast & Counting Numbers */}
        <InvestmentSection onOpenSiteVisit={() => handleOpenSiteVisit("Prime Investment Opportunities")} />

        {/* 9. Properties Listing - Filterable Grid */}
        <PropertyListing onOpenSiteVisit={(title) => handleOpenSiteVisit(title)} />

        {/* 10. Final CTA - Clean & Immersive */}
        <FinalCTA onOpenSiteVisit={() => handleOpenSiteVisit()} />

        {/* Luxury Footer */}
        <ScrollFooter />

        {/* Site Visit / Advisor Modal */}
        <SiteVisitModal
          isOpen={isSiteVisitOpen}
          onClose={handleCloseSiteVisit}
          defaultProperty={selectedProperty}
        />
      </div>
    </SmoothScrollProvider>
  );
}
