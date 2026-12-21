"use client";

import { useEffect, useState, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Bot,
  MessageSquareText,
  PhoneCall,
  Megaphone,
  Video,
  Activity,
  Sparkles,
  CalendarCheck,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

type TabTarget = "overview" | "calling" | "meta" | "social" | "settings";

interface OverviewResponse {
  configStatus: {
    llmBrain: string;
    voiceStack: string;
    metaConnected: boolean;
    instagramConnected: boolean;
    chatbotEnabled: boolean;
    autoCallNewLead: boolean;
  };
  kpis: {
    totalAutomations: number;
    websiteLeads: number;
    totalAiCalls: number;
    bookedFromCalls: number;
    recallCalls: number;
    avgCallSec: number;
    activeCampaigns: number;
    totalCampaigns: number;
    metaLeads: number;
    avgCpl: number;
    totalMetaSpend: number;
    totalSocialPosts: number;
    publishedPosts: number;
    scheduledPosts: number;
    todaysLeads: number;
    visitsBookedToday: number;
    missedVisitsCount: number;
  };
  bestAd: { name: string; cpl: number; leadsCount: number; city: string } | null;
  dailyTrend: { day: string; calls: number; leads: number; visits: number }[];
  funnel: { stage: string; count: number; percent: number; color: string }[];
  liveFeed: {
    id: string;
    agent: string;
    title: string;
    detail: string;
    badge: string;
    time: string;
    tone: "sky" | "amber" | "rose";
  }[];
  missedVisits: {
    id: string;
    visitDate: string;
    visitTime: string;
    leadId: string;
    leadName: string;
    phone: string;
    projectName: string;
  }[];
}

export function OverviewDashboardTab({
  onSwitchTab,
  onOpenChatbot,
}: {
  onSwitchTab: (tab: TabTarget) => void;
  onOpenChatbot: () => void;
}) {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recallingId, setRecallingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    setErrorMsg(null);
    fetch("/api/ai/overview")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok || d.error) {
          throw new Error(d.error || "Failed to load AI overview");
        }
        return d as OverviewResponse;
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((err: Error) => {
        setErrorMsg(err.message || "Unable to connect to AI Overview API");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRecall = async (v: OverviewResponse["missedVisits"][number]) => {
    setRecallingId(v.id);
    setToast(null);
    try {
      const res = await fetch("/api/ai/calling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: v.leadId,
          leadName: v.leadName,
          phone: v.phone,
          siteVisitId: v.id,
          triggerType: "MISSED_VISIT_RECALL",
        }),
      });
      if (res.ok) {
        setToast(`AI Recall initiated for ${v.leadName} (${v.phone}) — visit rescheduled!`);
        load();
      }
    } finally {
      setRecallingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl border border-[#e3deff] bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl border border-[#e3deff] bg-white" />
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-[#e3deff] bg-white p-8 text-center shadow-sm">
        <AlertTriangle className="h-10 w-10 text-amber-500" />
        <h3 className="mt-3 text-lg font-extrabold text-[#151236]">AI Telemetry Refresh Needed</h3>
        <p className="mt-1 max-w-md text-xs font-medium text-[#5f5d7a]">
          {errorMsg || "Unable to fetch live AI agent stats."} If you updated the database schema while the server was running, restart `npm run dev` once.
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="mt-4 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2 text-xs font-extrabold text-white shadow-md"
        >
          Retry Now
        </button>
      </div>
    );
  }

  const { kpis, configStatus, dailyTrend, funnel, liveFeed, missedVisits, bestAd } = data;

  return (
    <div className="space-y-5">
      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}

      {/* 4 Premium Live Agent Telemetry Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Agent 1: Website Chatbot */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#5b45ff] hover:shadow-lg hover:shadow-[#5b45ff]/10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#5b45ff] to-[#4338ca]" />
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              {configStatus.chatbotEnabled ? "24/7 Active" : "Paused"}
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">
              Agent 01 · Night Concierge
            </p>
            <h3 className="mt-0.5 text-base font-extrabold text-[#151236]">Website AI Chatbot</h3>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-[#f0edff] pt-3">
            <div>
              <p className="text-2xl font-extrabold text-[#151236] tabular-nums">
                {kpis.websiteLeads}
              </p>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">
                Brain: {configStatus.llmBrain}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenChatbot}
              className="inline-flex items-center gap-1 rounded-xl bg-[#f3f1ff] px-3 py-1.5 text-xs font-extrabold text-[#4338ca] transition hover:bg-[#5b45ff] hover:text-white"
            >
              Test Live <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Agent 2: AI Calling Agent */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-500 hover:shadow-lg hover:shadow-sky-500/10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-600" />
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-500/25">
              <PhoneCall className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-700">
              <Zap className="h-3 w-3" /> {configStatus.autoCallNewLead ? "30s Auto" : "Manual"}
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">
              Agent 02 · Voice Qualifier
            </p>
            <h3 className="mt-0.5 text-base font-extrabold text-[#151236]">AI Calling Agent</h3>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-[#f0edff] pt-3">
            <div>
              <p className="text-2xl font-extrabold text-[#151236] tabular-nums">
                {kpis.totalAiCalls}
              </p>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">
                {kpis.bookedFromCalls} visits · {kpis.recallCalls} recalls
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab("calling")}
              className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white"
            >
              Call Desk <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Agent 3: Meta Ads Agent */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-lg hover:shadow-amber-500/10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25">
              <Megaphone className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700">
              {kpis.activeCampaigns} Live Ads
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">
              Agent 03 · Performance Ads
            </p>
            <h3 className="mt-0.5 text-base font-extrabold text-[#151236]">Meta Ads Agent</h3>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-[#f0edff] pt-3">
            <div>
              <p className="text-2xl font-extrabold text-[#151236] tabular-nums">
                {kpis.metaLeads}
              </p>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">
                {kpis.avgCpl > 0 ? `Avg ₹${kpis.avgCpl}/lead` : `${kpis.totalCampaigns} campaigns`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab("meta")}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-700 transition hover:bg-amber-600 hover:text-white"
            >
              Ad Studio <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Agent 4: Social Media Reel Agent */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-500 hover:shadow-lg hover:shadow-rose-500/10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-pink-600" />
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25">
              <Video className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700">
              {kpis.publishedPosts} Published
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">
              Agent 04 · Content Engine
            </p>
            <h3 className="mt-0.5 text-base font-extrabold text-[#151236]">Social Reel Agent</h3>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-[#f0edff] pt-3">
            <div>
              <p className="text-2xl font-extrabold text-[#151236] tabular-nums">
                {kpis.totalSocialPosts}
              </p>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">
                {kpis.scheduledPosts} scheduled in queue
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab("social")}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-600 hover:text-white"
            >
              Reel Studio <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: 7-Day AI Automation Velocity Chart + AI Conversion Funnel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-7">
          <CardHeader className="mb-3 flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
                <Activity className="h-4 w-4 text-[#5b45ff]" />
                7-Day AI Automation Velocity
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Daily inbound leads, AI 30-second calls &amp; booked site visits
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#151236]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#5b45ff]" /> Leads
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0ea5e9]" /> AI Calls
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" /> Visits
              </span>
            </div>
          </CardHeader>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dailyTrend} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="aiLeadsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5b45ff" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#5b45ff" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="aiCallsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #d9d2ff",
                  backgroundColor: "#151236",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
                itemStyle={{ color: "#fff" }}
              />
              <Area
                type="monotone"
                dataKey="leads"
                name="Inbound Leads"
                stroke="#5b45ff"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#aiLeadsGrad)"
              />
              <Area
                type="monotone"
                dataKey="calls"
                name="AI Calls"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#aiCallsGrad)"
              />
              <Area
                type="monotone"
                dataKey="visits"
                name="Site Visits"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* AI Qualification Funnel */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-5">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
                <Sparkles className="h-4 w-4 text-[#5b45ff]" />
                AI Lead-to-Visit Funnel
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                End-to-end automated buyer qualification yield
              </p>
            </div>
          </CardHeader>

          <div className="space-y-3">
            {funnel.map((step) => (
              <div
                key={step.stage}
                className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#151236]">{step.stage}</span>
                  <span className="font-extrabold text-[#4338ca] tabular-nums">
                    {step.count}{" "}
                    <span className="font-semibold text-[#5f5d7a]">({step.percent}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e6e1fb]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(step.percent, step.count > 0 ? 8 : 0)}%`,
                      backgroundColor: step.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3: Live AI Feed + Missed Visit Recall + Morning Best Ad Highlight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Automation Pulse Feed */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-7">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
                <Bot className="h-4 w-4 text-[#5b45ff]" />
                Live AI Execution Stream
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Real-time actions executed across Calls, Meta Ads &amp; Social Studio
              </p>
            </div>
            <span className="rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-[10px] font-extrabold text-[#4338ca]">
              {kpis.totalAutomations} Total Actions
            </span>
          </CardHeader>

          {liveFeed.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
              Test Chatbot, AI Call, or Meta Lead to see live agent executions here
            </div>
          ) : (
            <ul className="space-y-2.5">
              {liveFeed.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          item.tone === "sky"
                            ? "bg-sky-100 text-sky-700"
                            : item.tone === "amber"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {item.agent}
                      </span>
                      <p className="truncate text-xs font-extrabold text-[#151236] sm:text-sm">
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-[#5f5d7a]">
                      {item.detail}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#d9d2ff] bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#4338ca]">
                    {item.badge}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Right Column: Missed Visit Recall + Best Ad Highlight */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="crm-card border-[#e3deff] bg-white">
            <CardHeader className="mb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  Missed Visit Recall Queue
                </CardTitle>
                <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                  1-Click AI callback to recover no-shows automatically
                </p>
              </div>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700 tabular-nums">
                {kpis.missedVisitsCount} pending
              </span>
            </CardHeader>

            {missedVisits.length === 0 ? (
              <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-emerald-200 bg-emerald-50/70 px-4 text-center text-xs font-bold text-emerald-700">
                <CalendarCheck className="mr-2 h-4 w-4 shrink-0" />
                Zero missed visits pending — all buyers followed up!
              </div>
            ) : (
              <ul className="space-y-2">
                {missedVisits.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-[#151236]">{v.leadName}</p>
                      <p className="truncate text-[11px] font-medium text-[#5f5d7a]">
                        {v.projectName} · {v.visitDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={recallingId === v.id}
                      onClick={() => handleRecall(v)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
                    >
                      {recallingId === v.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <PhoneCall className="h-3 w-3" />
                      )}
                      Recall
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Top Meta Ad & System Health Mini Card */}
          <Card className="crm-card border-[#d9d2ff] bg-gradient-to-br from-[#151236] via-[#241b66] to-[#4338ca] text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Morning Ad Winner
                </span>
                <p className="mt-1 text-base font-extrabold text-white">
                  {bestAd ? bestAd.name : "No Meta Ad Launched Yet"}
                </p>
                <p className="mt-1 text-xs text-indigo-100/85">
                  {bestAd
                    ? `${bestAd.leadsCount} leads · ₹${bestAd.cpl} CPL · ${formatINR(bestAd.leadsCount > 0 ? kpis.totalMetaSpend : 0)} total spend`
                    : "Launch a Housing campaign in Meta Ads Agent to track live CPL."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab("settings")}
                className="shrink-0 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
              >
                API Setup
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
