"use client";

import { useEffect, useState, useCallback } from "react";
import {
  PhoneCall,
  Bot,
  Clock,
  CheckCircle2,
  Sparkles,
  FileText,
  Loader2,
  Play,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface CallLogRow {
  id: string;
  leadName: string;
  phone: string;
  provider: string;
  triggerType: string;
  status: string;
  durationSec: number;
  transcript: string | null;
  summary: string | null;
  qualifiedBudget: string | null;
  qualifiedLocation: string | null;
  qualifiedBhk: string | null;
  visitBooked: boolean;
  createdAt: string;
}

export function CallingAgentTab() {
  const [calls, setCalls] = useState<CallLogRow[]>([]);
  const [stats, setStats] = useState({ totalCalls: 0, bookedCalls: 0, recallCalls: 0 });
  const [provider, setProvider] = useState("SIMULATOR");
  const [autoCall, setAutoCall] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [testName, setTestName] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [triggerType, setTriggerType] = useState<"AUTO_30S" | "MISSED_VISIT_RECALL" | "MANUAL">(
    "AUTO_30S"
  );
  const [selectedTranscript, setSelectedTranscript] = useState<CallLogRow | null>(null);

  const load = useCallback(() => {
    fetch("/api/ai/calling")
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) {
          setCalls(data.calls ?? []);
          setStats(data.stats ?? { totalCalls: 0, bookedCalls: 0, recallCalls: 0 });
          setProvider(data.provider ?? "SIMULATOR");
          setAutoCall(Boolean(data.autoCallNewLead));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDispatchCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhone.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/ai/calling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadName: testName.trim() || "Walk-in Buyer",
          phone: testPhone.trim(),
          triggerType,
        }),
      });
      const data = await res.json();
      if (data.success && data.callLog) {
        setTestName("");
        setTestPhone("");
        setSelectedTranscript(data.callLog);
        load();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI & Status Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Active Voice Stack</p>
          <p className="mt-1 text-lg font-extrabold text-[#151236]">{provider}</p>
          <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            {autoCall ? "30s Auto-Call ON" : "Manual Trigger"}
          </span>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Total AI Calls</p>
          <p className="mt-1 text-2xl font-extrabold text-[#151236] tabular-nums">
            {stats.totalCalls}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#5f5d7a]">Logged in CRM</p>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Visits Booked by AI</p>
          <p className="mt-1 text-2xl font-extrabold text-[#5b45ff] tabular-nums">
            {stats.bookedCalls}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#5f5d7a]">Zero human delay</p>
        </Card>
        <Card className="crm-card border-[#e3deff] bg-white">
          <p className="text-xs font-semibold text-[#5f5d7a]">Missed-Visit Recalls</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
            {stats.recallCalls}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#5f5d7a]">Recovered automatically</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Test / Manual Call Dispatcher */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-5">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <PhoneCall className="h-4 w-4 text-[#5b45ff]" />
                Dispatch 30-Second AI Call
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Qualify buyer in Hinglish &amp; auto-schedule site visit
              </p>
            </div>
          </CardHeader>

          <form onSubmit={handleDispatchCall} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">Buyer Name</label>
              <input
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="e.g. Rohan Sharma"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">Mobile Number *</label>
              <input
                type="tel"
                required
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="e.g. 9823011223"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#151236]">Call Scenario</label>
              <select
                value={triggerType}
                onChange={(e) => setTriggerType(e.target.value as typeof triggerType)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-sm text-[#151236] outline-none focus:border-[#5b45ff]"
              >
                <option value="AUTO_30S">New Lead — 30s Qualification &amp; Visit</option>
                <option value="MISSED_VISIT_RECALL">Missed Site Visit — AI Recall</option>
                <option value="MANUAL">Manual Follow-up Callback</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Trigger AI Call Now
            </button>
          </form>

          {selectedTranscript && (
            <div className="mt-4 rounded-xl border border-[#d9d2ff] bg-[#f8f7ff] p-3">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#4338ca]">
                <FileText className="h-3.5 w-3.5" />
                Transcript — {selectedTranscript.leadName}
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#151236]">
                {selectedTranscript.transcript || selectedTranscript.summary}
              </pre>
            </div>
          )}
        </Card>

        {/* Call History Table */}
        <Card className="crm-card border-[#e3deff] bg-white lg:col-span-7">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
                <Bot className="h-4 w-4 text-[#5b45ff]" />
                AI Call Logs &amp; Qualifications
              </CardTitle>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Click any row to inspect Hinglish transcript &amp; extracted buyer intent
              </p>
            </div>
          </CardHeader>

          {loading ? (
            <div className="flex h-48 items-center justify-center text-xs font-semibold text-[#5f5d7a]">
              Loading AI call logs...
            </div>
          ) : calls.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
              No AI calls logged yet — trigger a test call on the left or capture a website lead!
            </div>
          ) : (
            <div className="space-y-2.5">
              {calls.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedTranscript(c)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 text-left transition hover:border-[#5b45ff]/50 hover:bg-[#f2efff]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#151236]">{c.leadName}</p>
                      <span className="text-xs font-semibold text-[#5f5d7a] tabular-nums">
                        {c.phone}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-[#5b45ff] border border-[#e3deff]">
                        {c.triggerType.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-[#5f5d7a]">
                      {c.summary || "Qualification completed"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {c.visitBooked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Visit Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">
                        <Sparkles className="h-3 w-3" /> {c.status}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5f5d7a] tabular-nums">
                      <Clock className="h-3 w-3" /> {c.durationSec}s · {c.provider}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
