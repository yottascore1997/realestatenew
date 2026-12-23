"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Phone,
  MessageCircle,
  Bot,
  Calendar,
  MapPin,
  Wallet,
  Sparkles,
  ExternalLink,
  Check,
  Loader2,
  Copy,
} from "lucide-react";
import type { Lead } from "@/lib/leads/types";
import {
  LEAD_PIPELINE,
  LEAD_TEMPERATURES,
  getStatusConfig,
} from "@/lib/leads/constants";
import { cn } from "@/lib/utils";

type LeadQuickDrawerProps = {
  lead: Lead | null;
  onClose: () => void;
  onUpdated: (updated: Lead) => void;
  onAiCall?: (lead: Lead) => Promise<void>;
  callingLeadId?: string | null;
};

function toDateInput(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

function formatWaLink(mobile: string, name: string, project?: string | null) {
  const digits = mobile.replace(/\D/g, "");
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const text = project
    ? `Hi ${name}, thank you for enquiring about ${project} with Triyards Realty. Let me know a good time to connect!`
    : `Hi ${name}, thank you for reaching out to Triyards Realty. How can I assist you with your property search?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function LeadQuickDrawer({
  lead,
  onClose,
  onUpdated,
  onAiCall,
  callingLeadId,
}: LeadQuickDrawerProps) {
  const [status, setStatus] = useState("NEW");
  const [temperature, setTemperature] = useState("WARM");
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpTime, setFollowUpTime] = useState("11:00");
  const [project, setProject] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setStatus(lead.status);
    setTemperature(lead.temperature || "WARM");
    setFollowUpDate(toDateInput(lead.nextFollowUpDate));
    setFollowUpTime(lead.nextFollowUpTime || "11:00");
    setProject(lead.trackingProject || lead.projectName || "");
    setLocation(lead.trackingLocation || lead.preferredLocation || lead.city || "");
    setBudget(lead.budget || "");
    setNotes(lead.notes || "");
  }, [lead]);

  if (!lead) return null;

  const isCalling = callingLeadId === lead.id;
  const statusCfg = getStatusConfig(status);

  const applyPreset = (offsetDays: number, time: string) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    setFollowUpDate(d.toISOString().slice(0, 10));
    setFollowUpTime(time);
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(lead.mobile);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const nextFollowUpIso = followUpDate ? new Date(followUpDate).toISOString() : null;
      const body: Record<string, unknown> = {
        status,
        temperature,
        nextFollowUpDate: nextFollowUpIso,
        nextFollowUpTime: followUpDate ? followUpTime || null : null,
        trackingProject: project.trim() || null,
        trackingLocation: location.trim() || null,
        budget: budget.trim() || null,
        notes: notes.trim() || null,
        ...(status !== lead.status && notes.trim() ? { lastStatusRemark: notes.trim() } : {}),
      };

      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        onUpdated({
          ...lead,
          status,
          temperature,
          nextFollowUpDate: nextFollowUpIso,
          nextFollowUpTime: followUpDate ? followUpTime : null,
          trackingProject: project.trim() || null,
          trackingLocation: location.trim() || null,
          budget: budget.trim() || null,
          notes: notes.trim() || null,
        });
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close drawer"
        className="absolute inset-0 bg-[#151236]/40 backdrop-blur-[2px]"
      />

      <div className="relative flex h-full max-h-[100dvh] w-full max-w-md flex-col border-l border-[#e3deff] bg-white shadow-2xl">
        {/* Clean Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#ece9fc] bg-[#faf9ff] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold", statusCfg.bgLight, statusCfg.textColor)}>
                {statusCfg.label}
              </span>
              {lead.aiScore != null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-2 py-0.5 text-[10px] font-extrabold text-[#4338ca]">
                  <Sparkles className="h-2.5 w-2.5" /> Score {Math.round(lead.aiScore)}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 truncate text-lg font-extrabold text-[#151236]">
              {lead.fullName}
            </h2>
            <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-[#5f5d7a]">
              <span className="tabular-nums">{lead.mobile}</span>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-[#5b45ff] hover:bg-[#f3f1ff]"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#5f5d7a] transition hover:bg-[#ece9fc] hover:text-[#151236]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1-Click Instant Contact Strip */}
        <div className="grid shrink-0 grid-cols-3 gap-2 border-b border-[#ece9fc] px-4 py-2.5 sm:px-5 sm:py-3">
          <a
            href={`tel:${lead.mobile}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#e3deff] bg-white py-2 text-xs font-extrabold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
          >
            <Phone className="h-3.5 w-3.5 text-emerald-600" /> Call Now
          </a>
          <a
            href={formatWaLink(lead.mobile, lead.fullName, project)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
          {onAiCall ? (
            <button
              type="button"
              disabled={isCalling}
              onClick={() => onAiCall(lead)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] py-2 text-xs font-extrabold text-[#4338ca] transition hover:bg-[#5b45ff] hover:text-white disabled:opacity-60"
            >
              {isCalling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bot className="h-3.5 w-3.5" />}
              AI Call
            </button>
          ) : (
            <Link
              href={`/crm/leads/${lead.id}`}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#e3deff] bg-white py-2 text-xs font-extrabold text-[#5b45ff]"
            >
              Profile <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>

        {/* Scrollable Quick Edit Form */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-3.5 sm:space-y-5 sm:px-5 sm:py-4">
          {/* 1-Click Stage Pills */}
          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
              1-Click Stage
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {LEAD_PIPELINE.map((s) => {
                const active = status === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStatus(s.key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition",
                      active
                        ? "border-[#5b45ff] bg-[#5b45ff] text-white shadow-sm"
                        : "border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]/50"
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-white" : s.color)} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1-Click Temperature */}
          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
              Buyer Intent
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {LEAD_TEMPERATURES.map((t) => {
                const active = temperature === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTemperature(t.key)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-extrabold transition",
                      active
                        ? "border-[#5b45ff] bg-[#f3f1ff] text-[#4338ca] ring-2 ring-[#5b45ff]/20"
                        : "border-[#e3deff] bg-white text-[#5f5d7a] hover:border-[#5b45ff]/40"
                    )}
                  >
                    {t.icon} {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1-Click Follow-Up Presets */}
          <div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
                <Calendar className="h-3.5 w-3.5 text-[#5b45ff]" /> Next Follow-up
              </label>
              {followUpDate && (
                <button
                  type="button"
                  onClick={() => {
                    setFollowUpDate("");
                    setFollowUpTime("");
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset(0, "17:00")}
                className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
              >
                Today 5 PM
              </button>
              <button
                type="button"
                onClick={() => applyPreset(1, "11:00")}
                className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
              >
                Tomorrow 11 AM
              </button>
              <button
                type="button"
                onClick={() => applyPreset(3, "11:00")}
                className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
              >
                In 3 Days
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="h-9 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
              <input
                type="time"
                value={followUpTime}
                onChange={(e) => setFollowUpTime(e.target.value)}
                className="h-9 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
          </div>

          {/* Requirement Details */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-[#5f5d7a]">Project</label>
              <input
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="e.g. Skyline Heights"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[11px] font-bold text-[#5f5d7a]">
                <Wallet className="h-3 w-3 text-[#5b45ff]" /> Budget
              </label>
              <input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. ₹85 L"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-1 text-[11px] font-bold text-[#5f5d7a]">
                <MapPin className="h-3 w-3 text-[#5b45ff]" /> Location / City
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Manish Nagar, Nagpur"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
          </div>

          {/* Call Remark / Notes */}
          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
              Call Remark / Note
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write what happened on call, buyer preference, site visit timing..."
              className="mt-1.5 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 text-xs font-medium text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#ece9fc] bg-[#faf9ff] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
          <Link
            href={`/crm/leads/${lead.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#5b45ff] hover:underline"
          >
            360° Profile <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#5f5d7a] hover:text-[#151236] sm:px-4"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110 disabled:opacity-60 sm:px-5"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {saving ? "Saving..." : "Save Update"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
