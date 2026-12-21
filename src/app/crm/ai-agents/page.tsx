"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot,
  LayoutGrid,
  PhoneCall,
  Megaphone,
  Video,
  Settings,
  MessageSquareText,
  ExternalLink,
} from "lucide-react";
import { OverviewDashboardTab } from "@/components/crm/ai/overview-dashboard-tab";
import { CallingAgentTab } from "@/components/crm/ai/calling-agent-tab";
import { MetaAdsTab } from "@/components/crm/ai/meta-ads-tab";
import { SocialAgentTab } from "@/components/crm/ai/social-agent-tab";
import { AiSettingsTab } from "@/components/crm/ai/settings-tab";
import { AiPropertyChatbot } from "@/components/website/ai-property-chatbot";

type TabKey = "overview" | "calling" | "meta" | "social" | "settings";

const TABS: { key: TabKey; label: string; badge: string; icon: typeof Bot }[] = [
  { key: "overview", label: "Suite Dashboard", badge: "Live Pulse", icon: LayoutGrid },
  { key: "calling", label: "AI Calling Agent", badge: "30s Trigger", icon: PhoneCall },
  { key: "meta", label: "Meta Ads Agent", badge: "CPL & Leads", icon: Megaphone },
  { key: "social", label: "Social Reel Agent", badge: "9:16 Studio", icon: Video },
  { key: "settings", label: "API Keys & Rules", badge: "Config", icon: Settings },
];

export default function AiAgentsSuitePage() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [previewChatOpen, setPreviewChatOpen] = useState(false);

  return (
    <div className="space-y-5">
      <AiPropertyChatbot open={previewChatOpen} onClose={() => setPreviewChatOpen(false)} />

      {/* Sleek Editorial Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              <Bot className="h-3 w-3" /> 4-Agent Brokerage Suite
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Automation Ready
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#151236] sm:text-[26px]">
            AI Agents <span className="text-[#5b45ff]">Control Center</span>
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            24/7 Website Chatbot · 30s AI Calling &amp; Missed Visit Recall · Meta Housing Ads · Social Reel Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewChatOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
          >
            <MessageSquareText className="h-4 w-4" /> Test Website Chatbot
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
          >
            <Settings className="h-3.5 w-3.5" /> API Keys
          </button>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff]"
          >
            Live Site <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#e3deff] bg-white p-2 shadow-sm">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:bg-[#f3f1ff] hover:text-[#151236]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  active ? "bg-white/20 text-white" : "bg-[#f3f1ff] text-[#4338ca]"
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Workspace */}
      {tab === "overview" && (
        <OverviewDashboardTab
          onSwitchTab={setTab}
          onOpenChatbot={() => setPreviewChatOpen(true)}
        />
      )}
      {tab === "calling" && <CallingAgentTab />}
      {tab === "meta" && <MetaAdsTab />}
      {tab === "social" && <SocialAgentTab />}
      {tab === "settings" && <AiSettingsTab />}
    </div>
  );
}
