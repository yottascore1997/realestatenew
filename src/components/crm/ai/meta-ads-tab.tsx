"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Megaphone,
  Sparkles,
  Play,
  Pause,
  RefreshCw,
  Webhook,
  CheckCircle2,
  Loader2,
  TrendingDown,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

interface CampaignRow {
  id: string;
  name: string;
  city: string;
  dailyBudget: number;
  status: string;
  headline: string | null;
  primaryText: string | null;
  targetAudience: string | null;
  spend: number;
  leadsCount: number;
  cpl: number;
  aiVerdict: string | null;
}

export function MetaAdsTab() {
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [morningBrief, setMorningBrief] = useState("");
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalSpend: 0,
    totalLeads: 0,
    avgCpl: 0,
  });
  const [hasLiveToken, setHasLiveToken] = useState(false);

  const [name, setName] = useState("");
  const [city, setCity] = useState("Gurgaon");
  const [bhkFocus, setBhkFocus] = useState("3 BHK Luxury Residences");
  const [dailyBudget, setDailyBudget] = useState("2500");
  const [creating, setCreating] = useState(false);
  const [simulatingLead, setSimulatingLead] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/ai/meta-ads")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) {
          setCampaigns(d.campaigns ?? []);
          setMorningBrief(d.morningBrief ?? "");
          setStats(d.stats ?? stats);
          setHasLiveToken(Boolean(d.hasLiveMetaToken));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent, launchImmediately: boolean) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setToast(null);
    try {
      const res = await fetch("/api/ai/meta-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || `${city} ${bhkFocus}`,
          city,
          bhkFocus,
          dailyBudget: Number(dailyBudget || 1500),
          launchImmediately,
        }),
      });
      if (res.ok) {
        setName("");
        setToast(
          launchImmediately
            ? "Campaign launched with Housing Special Ad Category & live tracking!"
            : "AI Ad Draft created! Review copy and click Activate anytime."
        );
        load();
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleStatus = async (c: CampaignRow, simulateSync = false) => {
    await fetch("/api/ai/meta-ads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: c.id,
        status: simulateSync ? c.status : c.status === "ACTIVE" ? "PAUSED" : "ACTIVE",
        simulateSync,
      }),
    });
    load();
  };

  const simulateMetaWebhookLead = async () => {
    setSimulatingLead(true);
    setToast(null);
    try {
      const res = await fetch("/api/webhooks/meta-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Aarav Malhotra (Meta Ad)",
          mobile: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
          city,
          budget: "₹1.8 Cr",
          platform: "INSTAGRAM",
          campaignName: campaigns[0]?.name || `${city} Housing Campaign`,
        }),
      });
      if (res.ok) {
        setToast("Meta Instant Lead captured into CRM & 30s AI Callback triggered automatically!");
      }
    } finally {
      setSimulatingLead(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Morning AI Digest Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d9d2ff] bg-gradient-to-r from-[#151236] via-[#2b2079] to-[#5b45ff] p-5 text-white shadow-md">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3 w-3" /> Morning AI Ads Briefing
          </span>
          <p className="mt-2 text-sm font-bold leading-relaxed text-white">{morningBrief}</p>
          <p className="mt-1 text-xs text-indigo-200">
            Webhook Endpoint: <code className="rounded bg-white/10 px-1.5 py-0.5">/api/webhooks/meta-leads</code> · Mode:{" "}
            {hasLiveToken ? "Live Meta Graph API" : "CRM Sandbox + AI Copy Generator"}
          </p>
        </div>

        <button
          type="button"
          onClick={simulateMetaWebhookLead}
          disabled={simulatingLead}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#151236] shadow-md transition hover:bg-[#f3f1ff] disabled:opacity-60"
        >
          {simulatingLead ? <Loader2 className="h-4 w-4 animate-spin" /> : <Webhook className="h-4 w-4 text-[#5b45ff]" />}
          Test Meta Instant Lead → 30s AI Call
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Active Campaigns</p>
          <p className="mt-1 text-2xl font-extrabold text-[#151236] tabular-nums">
            {stats.activeCampaigns} / {stats.totalCampaigns}
          </p>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Total Ad Spend</p>
          <p className="mt-1 text-2xl font-extrabold text-[#151236] tabular-nums">
            {formatINR(stats.totalSpend)}
          </p>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Meta Leads Captured</p>
          <p className="mt-1 text-2xl font-extrabold text-[#5b45ff] tabular-nums">
            {stats.totalLeads}
          </p>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Average Cost/Lead</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 tabular-nums">
            {stats.avgCpl > 0 ? `₹${stats.avgCpl}` : "—"}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Campaign Launcher */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-5">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <Megaphone className="h-4 w-4 text-[#5b45ff]" />
                AI Meta Ad Launcher
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Generates Housing-compliant ad copy &amp; targeting; you approve budget
              </p>
            </div>
          </CardHeader>

          <form onSubmit={(e) => handleCreate(e, true)} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">Campaign Title</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Golf Course Ext 3BHK Launch"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#151236]">Target City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#151236]">
                  Daily Budget (₹)
                </label>
                <input
                  type="number"
                  min={500}
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(e.target.value)}
                  className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">
                Inventory Focus
              </label>
              <input
                type="text"
                value={bhkFocus}
                onChange={(e) => setBhkFocus(e.target.value)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={creating}
                onClick={(e) => handleCreate(e, false)}
                className="rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] py-2.5 text-xs font-extrabold text-[#4338ca] transition hover:bg-[#e7e2ff]"
              >
                Save AI Draft
              </button>
              <button
                type="submit"
                disabled={creating}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Approve &amp; Launch
              </button>
            </div>
          </form>
        </Card>

        {/* Active Campaigns List */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-7">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <TrendingDown className="h-4 w-4 text-emerald-600" />
                Live &amp; Draft Meta Campaigns
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                One-click budget pause/resume &amp; AI CPL grading
              </p>
            </div>
          </CardHeader>

          {campaigns.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
              No Meta Ad campaigns yet — create one on the left in 10 seconds!
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-extrabold text-[#151236]">{c.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                            c.status === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-[#5b45ff]">{c.headline}</p>
                      <p className="mt-1 text-xs font-medium text-[#5f5d7a]">{c.primaryText}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(c, true)}
                        className="rounded-lg border border-[#d9d2ff] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#151236] hover:bg-[#f3f1ff]"
                        title="Sync / Pull latest ad metrics"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(c, false)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#151236] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#5b45ff]"
                      >
                        {c.status === "ACTIVE" ? (
                          <>
                            <Pause className="h-3 w-3" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" /> Launch
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3deff] pt-2.5 text-xs">
                    <div className="flex flex-wrap gap-3 font-bold text-[#151236] tabular-nums">
                      <span>Daily: ₹{c.dailyBudget}</span>
                      <span>Spend: ₹{c.spend}</span>
                      <span>Leads: {c.leadsCount}</span>
                      <span className="text-[#5b45ff]">
                        CPL: {c.cpl > 0 ? `₹${c.cpl}` : "—"}
                      </span>
                    </div>
                    {c.aiVerdict && (
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#4338ca] border border-[#e3deff]">
                        {c.aiVerdict}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
