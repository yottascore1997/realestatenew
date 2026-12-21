"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  MapPin,
  Box,
  ArrowLeftRight,
  Calculator,
  BarChart3,
  ArrowRight,
  Scale,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import {
  DiscoveryModals,
  type DiscoveryModalType,
  type DiscoveryProjectItem,
} from "@/components/website/discovery-modals";
import { AiPropertyChatbot } from "@/components/website/ai-property-chatbot";

export function DiscoveryHubSection({
  projects,
}: {
  projects: DiscoveryProjectItem[];
}) {
  const [modal, setModal] = useState<DiscoveryModalType>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const quickTools = [
    {
      title: "AI Property Finder",
      desc: "Get personalized recommendations",
      icon: Sparkles,
      onClick: () => setChatOpen(true),
    },
    {
      title: "Locality Intelligence",
      desc: "Know the area, amenities & growth",
      icon: MapPin,
      onClick: () => setModal("locality"),
    },
    {
      title: "3D Project Experience",
      desc: "Explore projects virtually",
      icon: Box,
      onClick: () => setModal("tour3d"),
    },
    {
      title: "Compare Projects",
      desc: "Find the best fit for you",
      icon: ArrowLeftRight,
      onClick: () => setModal("compare"),
    },
    {
      title: "EMI Calculator",
      desc: "Plan your home finances",
      icon: Calculator,
      onClick: () => setModal("emi"),
    },
    {
      title: "Investment Analyzer",
      desc: "Check rental yield & ROI",
      icon: BarChart3,
      onClick: () => setModal("roi"),
    },
  ];

  return (
    <section className="border-b border-[#e3deff] bg-white pb-12 pt-2">
      <AiPropertyChatbot open={chatOpen} onClose={() => setChatOpen(false)} />
      <DiscoveryModals
        activeModal={modal}
        onClose={() => setModal(null)}
        projects={projects}
      />

      {/* 6-ITEM QUICK TOOLS BAR */}
      <div className="border-y border-[#e3deff] bg-[#f8f7ff]">
        <div className="w-full px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 divide-y divide-[#e3deff] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
            {quickTools.map(({ title, desc, icon: Icon, onClick }) => (
              <button
                key={title}
                type="button"
                onClick={onClick}
                className="group flex items-center gap-3 px-3 py-3.5 text-left transition-colors hover:bg-white"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d9d2ff] bg-white text-[#5b45ff] shadow-sm transition group-hover:bg-[#5b45ff] group-hover:text-white">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-[#151236] group-hover:text-[#5b45ff]">
                    {title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[#5f5d7a]">
                    {desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2-CARD HUMAN-RELATABLE EDITORIAL DISCOVERY SECTION (Locality Intelligence + Compare Projects) */}
      <div className="mt-8 w-full px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* CARD 1: EXPLORE LOCALITY INTELLIGENCE */}
          <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#d9d2ff] bg-gradient-to-br from-white via-[#fcfbff] to-[#f4f1ff] shadow-[0_14px_40px_rgba(21,18,54,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#5b45ff] hover:shadow-[0_20px_50px_rgba(91,69,255,0.14)] sm:min-h-[270px] sm:flex-row">
            <div className="order-2 flex flex-1 flex-col justify-between p-6 sm:order-1 sm:w-[54%] sm:p-7">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5b45ff] shadow-xs">
                    <MapPin className="h-3 w-3" /> Neighbourhood Insights
                  </span>
                  <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    New
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-extrabold leading-tight tracking-tight text-[#151236] sm:text-[1.4rem]">
                  Explore Locality Intelligence
                </h3>

                <p className="mt-2 text-xs font-medium leading-relaxed text-[#5f5d7a] sm:text-[13px]">
                  See what daily family life feels like before deciding — schools, hospitals, metro connectivity &amp; real appreciation trends.
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#151236]">
                    <TrendingUp className="h-3 w-3 text-emerald-600" /> +12% YoY Growth
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#151236]">
                    <CheckCircle2 className="h-3 w-3 text-[#5b45ff]" /> Schools &amp; Metro Map
                  </span>
                </div>
              </div>

              <Link
                href="/localities/manish-nagar"
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition-all hover:brightness-110"
              >
                Explore Localities
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="relative order-1 h-[220px] w-full shrink-0 overflow-hidden sm:order-2 sm:h-auto sm:w-[46%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/discovery-locality.jpg"
                alt="Happy couple exploring residential neighbourhood"
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151236]/75 via-[#151236]/10 to-transparent" />
              <div className="absolute inset-x-3.5 bottom-3.5 rounded-2xl border border-white/25 bg-[#151236]/70 px-3.5 py-2.5 text-white backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#a998ff]">
                  Live Area Guide
                </p>
                <p className="mt-0.5 truncate text-xs font-extrabold">
                  Manish Nagar · Besa · Dharampeth
                </p>
              </div>
            </div>
          </div>

          {/* CARD 2: COMPARE PROJECTS */}
          <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#d9d2ff] bg-gradient-to-br from-white via-[#fcfbff] to-[#f4f1ff] shadow-[0_14px_40px_rgba(21,18,54,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#5b45ff] hover:shadow-[0_20px_50px_rgba(91,69,255,0.14)] sm:min-h-[270px] sm:flex-row">
            <div className="order-2 flex flex-1 flex-col justify-between p-6 sm:order-1 sm:w-[54%] sm:p-7">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5b45ff] shadow-xs">
                    <Scale className="h-3 w-3" /> Smart Comparison
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-extrabold leading-tight tracking-tight text-[#151236] sm:text-[1.4rem]">
                  Compare Projects Side by Side
                </h3>

                <p className="mt-2 text-xs font-medium leading-relaxed text-[#5f5d7a] sm:text-[13px]">
                  Shortlisting your next home with family? Compare carpet area, pricing, possession dates &amp; builder track record in one clear view.
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#151236]">
                    <CheckCircle2 className="h-3 w-3 text-[#5b45ff]" /> Price &amp; Carpet Area
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e3deff] bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#151236]">
                    <CheckCircle2 className="h-3 w-3 text-[#5b45ff]" /> RERA Verified
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModal("compare")}
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition-all hover:brightness-110"
              >
                Compare Now
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="relative order-1 h-[220px] w-full shrink-0 overflow-hidden sm:order-2 sm:h-auto sm:w-[46%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/discovery-compare.jpg"
                alt="Couple comparing residential floor plans at home"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151236]/75 via-[#151236]/10 to-transparent" />
              <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2 rounded-2xl border border-white/25 bg-[#151236]/70 px-3.5 py-2.5 text-white backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#a998ff]">
                    Family Shortlist
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold">Compare 2 Projects</p>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[10px] font-extrabold text-[#151236]">
                  VS
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
