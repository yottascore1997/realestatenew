"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Bot,
  PhoneCall,
  Sparkles,
  CalendarCheck,
  AlertTriangle,
  Users,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface MissedVisit {
  id: string;
  visitDate: string;
  visitTime: string;
  status: string;
  leadId: string;
  leadName: string;
  phone: string;
  projectName: string;
}

interface CommandSummary {
  todaysLeads: number;
  aiQualifiedToday: number;
  totalHotQualified: number;
  visitsBookedToday: number;
  aiCallsToday: number;
  missedVisitsCount: number;
  missedVisits: MissedVisit[];
}

export function AiCommandWidget() {
  const [summary, setSummary] = useState<CommandSummary | null>(null);
  const [callingId, setCallingId] = useState<string | null>(null);
  const [recallToast, setRecallToast] = useState<string | null>(null);

  const loadSummary = useCallback(() => {
    fetch("/api/ai/command-summary")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && !data.error) setSummary(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const triggerRecall = async (visit: MissedVisit) => {
    setCallingId(visit.id);
    setRecallToast(null);
    try {
      const res = await fetch("/api/ai/calling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: visit.leadId,
          leadName: visit.leadName,
          phone: visit.phone,
          siteVisitId: visit.id,
          triggerType: "MISSED_VISIT_RECALL",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRecallToast(`AI Recall dispatched for ${visit.leadName} (${visit.phone})`);
        loadSummary();
      }
    } finally {
      setCallingId(null);
    }
  };

  if (!summary) return null;

  return (
    <Card className="crm-card border-[#d9d2ff] bg-gradient-to-br from-white via-white to-[#f6f4ff]">
      <CardHeader className="mb-3 flex-wrap gap-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5b45ff] text-white shadow-sm">
              <Bot className="h-4 w-4" />
            </span>
            Owner Daily AI Pulse
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Today&apos;s inbound leads, AI qualification, visits booked &amp; 1-click missed-visit recall
          </p>
        </div>

        <Link
          href="/crm/ai-agents"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#151236] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#5b45ff]"
        >
          Open 4 AI Agents <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      {recallToast && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {recallToast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 4 Today Owner Tiles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5f5d7a]">
              <Users className="h-3.5 w-3.5 text-[#5b45ff]" />
              Today&apos;s Leads
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#151236] tabular-nums">
              {summary.todaysLeads}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#5f5d7a]">
              {summary.aiCallsToday} AI calls today
            </p>
          </div>

          <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5f5d7a]">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              AI Qualified
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#151236] tabular-nums">
              {summary.aiQualifiedToday}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">
              {summary.totalHotQualified} hot active
            </p>
          </div>

          <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5f5d7a]">
              <CalendarCheck className="h-3.5 w-3.5 text-sky-600" />
              Visits Booked
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#151236] tabular-nums">
              {summary.visitsBookedToday}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#5f5d7a]">Booked today</p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
              Missed Visits
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-rose-700 tabular-nums">
              {summary.missedVisitsCount}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-rose-700">Needs AI recall</p>
          </div>
        </div>

        {/* Missed Visit 1-Click AI Recall Panel */}
        <div className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-extrabold text-[#151236]">Missed Visit Recall Queue</p>
            <Link
              href="/crm/ai-agents"
              className="text-[11px] font-bold text-[#5b45ff] hover:underline"
            >
              Call Logs
            </Link>
          </div>

          {summary.missedVisits.length === 0 ? (
            <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-[#d9d2ff] bg-white px-3 text-center text-xs font-semibold text-emerald-700">
              No missed visits pending right now — 100% follow-up up to date!
            </div>
          ) : (
            <ul className="space-y-2">
              {summary.missedVisits.slice(0, 2).map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#e3deff] bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#151236]">{v.leadName}</p>
                    <p className="truncate text-[10px] font-medium text-[#5f5d7a]">
                      {v.projectName} · {v.visitDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={callingId === v.id}
                    onClick={() => triggerRecall(v)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
                  >
                    {callingId === v.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <PhoneCall className="h-3 w-3" />
                    )}
                    AI Recall
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
