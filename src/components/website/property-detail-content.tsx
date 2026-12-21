"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin, Bed, Bath, Maximize, Car, Building2, Heart, Share2, Camera,
  BadgeCheck, ChevronRight, ChevronDown, Calendar, Phone, Mail, Star, Download,
  Dumbbell, Waves, Users, Shield, Zap, TreePine, Home, FileText, Hash, Eye,
  Send, MessageSquare, Link2, Layers, Compass, Clock,
} from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import { ContactTrigger } from "@/components/website/contact-trigger";
import type { PropertyDetail } from "@/lib/website/property-detail-data";

const AMENITY_ICONS: Record<string, typeof Waves> = {
  "Swimming Pool": Waves,
  Gymnasium: Dumbbell,
  "Club House": Building2,
  "Landscaped Garden": TreePine,
  "Children's Play Area": Users,
  "24/7 Security": Shield,
  "Power Backup": Zap,
  "Covered Parking": Car,
  "Indoor Games": Layers,
  "Jogging Track": Compass,
};

function calcEmi(principal: number, rate: number, years: number) {
  const r = rate / 12 / 100;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function SectionCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-[#ece9fc] bg-white p-5 sm:p-6", className)}>
      <h2 className="text-lg font-bold text-[#151236] sm:text-xl">{title}</h2>
      {children}
    </section>
  );
}

type PropertyDetailContentProps = {
  property: PropertyDetail;
};

export function PropertyDetailContent({ property }: PropertyDetailContentProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [readMore, setReadMore] = useState(false);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [tenure, setTenure] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);

  const images = property.images.length > 0 ? property.images : [property.image].filter(Boolean) as string[];
  const loanAmount = property.price * (1 - downPaymentPct / 100);
  const extraPhotos = Math.max(images.length - 4, 8);

  const emi = useMemo(
    () => Math.round(calcEmi(loanAmount, interestRate, tenure)),
    [loanAmount, interestRate, tenure]
  );

  const statusLabel = property.status.replace(/_/g, " ");

  const stats = [
    { icon: Bed, value: `${property.bedrooms} Bedrooms` },
    { icon: Bath, value: `${property.bathrooms} Bathrooms` },
    { icon: Maximize, value: `${property.sqft?.toLocaleString() ?? "—"} Sq.Ft.` },
    { icon: Car, value: `${property.parking} Parking` },
    { icon: Building2, value: `${property.floor} Floor (Total ${property.totalFloors} Floors)` },
  ];

  const highlights = [
    { icon: Hash, label: "Property ID", value: property.propertyId },
    { icon: FileText, label: "RERA ID", value: property.reraId },
    { icon: Home, label: "Property Type", value: property.type.replace(/_/g, " ") },
    { icon: Calendar, label: "Possession Status", value: property.possession },
    { icon: Layers, label: "Furnishing", value: property.furnishing },
    { icon: Clock, label: "Age of Property", value: property.propertyAge },
    { icon: Compass, label: "Facing", value: property.facing },
    { icon: Building2, label: "Floor", value: property.floor },
    { icon: Building2, label: "Total Floors", value: String(property.totalFloors) },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7ff] pb-14">
      {/* Breadcrumbs — full screen-to-screen width */}
      <div className="border-b border-[#ece9fc] bg-white">
        <div className="flex w-full flex-wrap items-center gap-1.5 px-4 py-3 text-[13px] text-[#64627f] sm:px-6 lg:px-10">
          <Link href="/" className="hover:text-[#5b45ff]">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/properties" className="hover:text-[#5b45ff]">Properties</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-[#151236]">{property.title}</span>
        </div>
      </div>

      <div className="w-full px-4 pt-5 sm:px-6 lg:px-10">
        {/* Gallery — full screen-to-screen width */}
        <div className="overflow-hidden rounded-2xl border border-[#ece9fc] bg-white">
          <div className="relative h-[260px] w-full sm:h-[380px] lg:h-[430px]">
            <img
              src={images[activeImage] || property.image || ""}
              alt={property.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-3 top-3 flex gap-2 sm:left-4 sm:top-4">
              {property.featured && (
                <span className="rounded-full bg-[#e9e4ff]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5b45ff] backdrop-blur-md">
                  Featured
                </span>
              )}
              <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#151236]">
                {statusLabel}
              </span>
            </div>
            <div className="absolute right-3 top-3 flex gap-2 sm:right-4 sm:top-4">
              <button type="button" aria-label="Save" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-500 hover:text-rose-500">
                <Heart className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Share" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-500 hover:text-[#5b45ff]">
                <Share2 className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-[#151236] backdrop-blur-md sm:bottom-4 sm:left-4"
            >
              <Camera className="h-3.5 w-3.5 text-[#5b45ff]" />
              View Photos
            </button>
          </div>
          <div className="grid grid-cols-5 gap-0 border-t border-[#ece9fc]">
            {images.slice(0, 5).map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImage(i)}
                className={cn(
                  "relative h-20 overflow-hidden border-r border-[#ece9fc] last:border-r-0 sm:h-24",
                  activeImage === i && "ring-2 ring-inset ring-[#5b45ff]"
                )}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
                {i === 4 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#151236]/60 text-xs font-bold text-white sm:text-sm">
                    + {extraPhotos} More
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Two-column body */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8">
          {/* LEFT */}
          <div className="min-w-0 space-y-5">
            {/* Title header */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-2">
                  <h1 className="text-2xl font-extrabold leading-snug text-[#151236] sm:text-3xl">
                    {property.title}
                  </h1>
                  <BadgeCheck className="mt-1.5 h-5 w-5 shrink-0 text-[#5b45ff] sm:h-6 sm:w-6" />
                </div>
                <div className="lg:hidden">
                  <p className="text-2xl font-extrabold text-[#151236]">{formatINR(property.price)}</p>
                  <p className="text-xs font-semibold text-[#5b45ff]">All Inclusive · Zero Brokerage</p>
                </div>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#64627f]">
                <MapPin className="h-4 w-4 shrink-0 text-[#5b45ff]" />
                {property.address}, {property.city}, {property.state} {property.zipCode}
              </p>

              {/* Stats row */}
              <div className="mt-5 flex flex-wrap divide-x divide-[#ece9fc] border-y border-[#ece9fc] bg-[#f8f7ff]">
                {stats.map(({ icon: Icon, value }) => (
                  <div key={value} className="flex min-w-[50%] flex-1 items-center gap-2 px-3 py-3 sm:min-w-0 sm:flex-col sm:px-4 sm:text-center">
                    <Icon className="h-4 w-4 shrink-0 text-[#5b45ff] sm:mx-auto" />
                    <span className="text-xs font-semibold text-[#151236] sm:text-[13px]">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Overview */}
            <SectionCard title="Overview">
              <p className={cn("mt-3 text-sm leading-relaxed text-[#64627f]", !readMore && "line-clamp-3")}>
                {property.description}
              </p>
              <button
                type="button"
                onClick={() => setReadMore((v) => !v)}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#5b45ff] hover:text-[#1a1546]"
              >
                {readMore ? "Read Less" : "Read More"}
                <ChevronDown className={cn("h-4 w-4 transition-transform", readMore && "rotate-180")} />
              </button>
            </SectionCard>

            {/* Amenities */}
            <SectionCard title="Amenities">
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {property.amenities.map((a) => {
                  const Icon = AMENITY_ICONS[a] ?? Home;
                  return (
                    <div key={a} className="flex flex-col items-center rounded-xl border border-[#ece9fc] bg-[#f8f7ff] px-2 py-4 text-center">
                      <Icon className="h-5 w-5 text-[#5b45ff]" strokeWidth={1.7} />
                      <span className="mt-2 text-[11px] font-medium leading-tight text-[#151236] sm:text-xs">{a}</span>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                className="mt-4 rounded-full border border-[#e7e2ff] bg-[#f8f7ff] px-4 py-2 text-xs font-semibold text-[#151236] hover:border-[#5b45ff]"
              >
                View All Amenities
              </button>
            </SectionCard>

            {/* Nearby */}
            <SectionCard title="Nearby Places">
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {property.nearby.map((place) => (
                  <div key={place.name} className="flex items-center justify-between rounded-xl border border-[#ece9fc] bg-[#f8f7ff] px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#5b45ff]" strokeWidth={1.7} />
                      <span className="truncate text-sm font-medium text-[#151236]">{place.name}</span>
                    </div>
                    <span className="ml-2 shrink-0 text-xs font-medium text-[#64627f]">{place.distance}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-4 rounded-full border border-[#e7e2ff] bg-[#f8f7ff] px-4 py-2 text-xs font-semibold text-[#151236] hover:border-[#5b45ff]"
              >
                View All
              </button>
            </SectionCard>

            {/* Floor plan */}
            <SectionCard title="Floor Plan">
              <div className="mt-4 flex flex-col overflow-hidden rounded-xl border border-[#ece9fc] sm:flex-row">
                <div className="h-44 shrink-0 sm:h-auto sm:w-[45%]">
                  <img
                    src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&h=400&fit=crop&q=85"
                    alt="Floor plan"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center border-t border-[#ece9fc] p-5 sm:border-l sm:border-t-0 sm:p-6">
                  <p className="text-lg font-bold text-[#151236]">
                    {property.bedrooms} BHK {property.type.charAt(0) + property.type.slice(1).toLowerCase().replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 text-sm text-[#64627f]">
                    Carpet Area: {property.sqft?.toLocaleString() ?? "—"} Sq.Ft.
                  </p>
                  <button
                    type="button"
                    className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#1a1546] px-4 py-2 text-xs font-semibold text-[#1a1546] hover:bg-[#1a1546] hover:text-white transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    View Floor Plan
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* RIGHT SIDEBAR — sticky */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            {/* Price card */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <p className="text-2xl font-extrabold text-[#151236] sm:text-3xl">{formatINR(property.price)}</p>
              <p className="mt-0.5 text-xs font-semibold text-[#5b45ff]">All Inclusive · Zero Brokerage</p>
              <ContactTrigger
                inquiryType="Request Site Visit"
                context={property.title}
                defaultMessage={`I would like to schedule a site visit for ${property.title} in ${property.city}.`}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6c4bff] to-[#4e35f3] py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105"
              >
                <Calendar className="h-4 w-4" />
                Request a Visit
              </ContactTrigger>
              <ContactTrigger
                inquiryType="Buy Property"
                context={property.title}
                defaultMessage={`Please share more details about ${property.title}.`}
                className="mt-2.5 flex w-full items-center justify-center rounded-full border border-[#e7e2ff] bg-[#f8f7ff] py-2.5 text-sm font-semibold text-[#151236] transition-colors hover:border-[#5b45ff]"
              >
                Get More Details
              </ContactTrigger>
            </div>

            {/* Contact Agent */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <h3 className="text-base font-bold text-[#151236]">Contact Advisor</h3>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f4f1ff] border border-[#e7e2ff] text-base font-bold text-[#151236]">
                  {property.agent.avatar ? (
                    <img src={property.agent.avatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    property.agent.name.split(" ").map((n) => n[0]).join("")
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#151236]">{property.agent.name}</p>
                  <p className="truncate text-xs text-[#64627f]">{property.agent.designation}</p>
                  <div className="mt-0.5 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold text-[#64627f]">{property.agent.rating}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${property.agent.phone.replace(/\s/g, "")}`}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#ece9fc] py-2.5 text-xs font-semibold text-[#151236] hover:bg-[#f8f7ff] sm:text-sm"
                >
                  <Phone className="h-4 w-4 text-[#5b45ff]" />
                  Call
                </a>
                <a
                  href={`mailto:${property.agent.email}`}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#ece9fc] py-2.5 text-xs font-semibold text-[#151236] hover:bg-[#f8f7ff] sm:text-sm"
                >
                  <Mail className="h-4 w-4 text-[#5b45ff]" />
                  Email
                </a>
              </div>
            </div>

            {/* Highlights */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <h3 className="text-base font-bold text-[#151236]">Property Highlights</h3>
              <ul className="mt-3 space-y-0">
                {highlights.map(({ icon: Icon, label, value }) => (
                  <li key={label} className="flex items-center justify-between gap-3 border-b border-[#f4f1ff] py-2.5 last:border-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-[#5b45ff]" strokeWidth={1.7} />
                      <span className="text-xs text-[#64627f] sm:text-sm">{label}</span>
                    </div>
                    <span className="shrink-0 text-right text-xs font-semibold text-[#151236] sm:text-sm">{value}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Share */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <h3 className="text-base font-bold text-[#151236]">Share this Property</h3>
              <div className="mt-3 flex gap-2">
                {[Share2, Send, MessageSquare, Mail, Link2].map((Icon, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label="Share"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ece9fc] text-[#64627f] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Brochure */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f2eeff] border border-[#e7e2ff]">
                  <FileText className="h-5 w-5 text-[#5b45ff]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#151236]">Download Brochure</p>
                  <p className="text-xs text-slate-400">{property.title.replace(/\s+/g, "_")}.pdf</p>
                </div>
              </div>
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#ece9fc] bg-[#f8f7ff] py-2.5 text-sm font-semibold text-[#151236] hover:border-[#5b45ff]"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>

            {/* EMI Calculator */}
            <div className="rounded-2xl border border-[#ece9fc] bg-white p-5">
              <h3 className="text-base font-bold text-[#151236]">Mortgage Calculator</h3>
              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="text-xs font-medium text-[#64627f]">Property Price</label>
                  <p className="mt-0.5 text-sm font-bold text-[#151236]">{formatINR(property.price)}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#64627f]">Down Payment</label>
                    <span className="text-xs font-bold text-[#5b45ff]">{downPaymentPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={50}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="mt-1.5 h-1.5 w-full accent-[#5b45ff]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#64627f]">Loan Tenure</label>
                  <select
                    value={tenure}
                    onChange={(e) => setTenure(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#ece9fc] px-3 py-2 text-sm text-[#151236]"
                  >
                    {[10, 15, 20, 25, 30].map((y) => (
                      <option key={y} value={y}>{y} Years</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#64627f]">Interest Rate (% p.a.)</label>
                  <input
                    type="number"
                    step={0.1}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#ece9fc] px-3 py-2 text-sm text-[#151236]"
                  />
                </div>
                <div className="border-t border-[#f4f1ff] pt-3">
                  <p className="text-xs text-[#64627f]">Estimated EMI</p>
                  <p className="text-xl font-extrabold text-[#151236]">
                    ₹ {emi.toLocaleString("en-IN")}{" "}
                    <span className="text-sm font-normal text-slate-400">/ month</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="w-full rounded-full bg-[#1a1546] py-2.5 text-sm font-semibold text-white hover:bg-[#5b45ff] transition-colors"
                >
                  Calculate EMI
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
