"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Bot,
  Eye,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Lead } from "@/lib/leads/types";
import {
  LEAD_PIPELINE,
  getStatusConfig,
  getTemperatureConfig,
  getSourceLabel,
} from "@/lib/leads/constants";
import { cn } from "@/lib/utils";

interface LeadTableProps {
  leads: Lead[];
  loading: boolean;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onStatusChangeRequest: (leadId: string, status: string, lead: Lead) => void;
  onFollowUpChange: (leadId: string, date: string, time: string) => void;
  onTrackingChange?: (leadId: string, project: string, location: string) => void;
  onRemarkSave: (leadId: string, remark: string) => void;
  onAiCall?: (lead: Lead) => Promise<void>;
  callingLeadId?: string | null;
  onOpenLead?: (lead: Lead) => void;
}

function toLocalIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatFollowUpLabel(dateStr?: string | null, timeStr?: string | null) {
  if (!dateStr) return null;
  const iso = dateStr.slice(0, 10);
  const today = toLocalIsoDate(0);
  const tomorrow = toLocalIsoDate(1);
  const isOverdue = iso < today;
  let dayLabel = iso;
  if (iso === today) dayLabel = "Today";
  else if (iso === tomorrow) dayLabel = "Tomorrow";
  else {
    const parsed = new Date(`${iso}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      dayLabel = parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    }
  }
  return {
    text: timeStr ? `${dayLabel} · ${timeStr}` : dayLabel,
    isToday: iso === today,
    isOverdue,
  };
}

function whatsappHref(lead: Lead) {
  const digits = lead.mobile.replace(/\D/g, "").slice(-10);
  const target = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Hi ${lead.fullName}, reaching out from Triyards Realty regarding your property enquiry.`
  );
  return `https://wa.me/${target}?text=${text}`;
}

function RemarkCell({
  initial,
  onSave,
}: {
  initial?: string | null;
  onSave: (val: string) => void;
}) {
  const [val, setVal] = useState(initial ?? "");
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setVal(initial ?? "");
  }, [initial]);

  const commit = () => {
    if (val === (initial ?? "")) return;
    onSave(val);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1200);
  };

  return (
    <div className="relative flex items-center">
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
        }}
        placeholder="Add quick note..."
        className="w-full min-w-[140px] rounded-lg border border-transparent bg-[#f8f7ff] px-2.5 py-1.5 text-xs font-medium text-[#151236] placeholder-[#9490ad] transition-colors hover:border-[#d9d2ff] focus:border-[#5b45ff] focus:bg-white focus:outline-none"
      />
      {savedFlash && (
        <Check className="absolute right-2 h-3.5 w-3.5 text-emerald-600" />
      )}
    </div>
  );
}

function FollowUpCell({
  lead,
  onChange,
}: {
  lead: Lead;
  onChange: (leadId: string, date: string, time: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(lead.nextFollowUpDate ? lead.nextFollowUpDate.slice(0, 10) : "");
  const [time, setTime] = useState(lead.nextFollowUpTime ?? "11:00");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDate(lead.nextFollowUpDate ? lead.nextFollowUpDate.slice(0, 10) : "");
    setTime(lead.nextFollowUpTime ?? "11:00");
  }, [lead.nextFollowUpDate, lead.nextFollowUpTime]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const badge = formatFollowUpLabel(lead.nextFollowUpDate, lead.nextFollowUpTime);

  const applyPreset = (d: string, t: string) => {
    setDate(d);
    setTime(t);
    onChange(lead.id, d, t);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors",
          badge?.isOverdue
            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : badge?.isToday
              ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
              : badge
                ? "border-[#d9d2ff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]"
                : "border-dashed border-[#d9d2ff] bg-white text-[#6b6885] hover:border-[#5b45ff] hover:text-[#5b45ff]"
        )}
      >
        <CalendarClock className="h-3.5 w-3.5 shrink-0" />
        <span className="whitespace-nowrap">{badge ? badge.text : "+ Schedule"}</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-60 rounded-xl border border-[#d9d2ff] bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
              1-Click Follow-up
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-[#8c89a6] hover:bg-[#f3f1ff] hover:text-[#151236]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset(toLocalIsoDate(0), "17:00")}
              className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
            >
              Today 5 PM
            </button>
            <button
              type="button"
              onClick={() => applyPreset(toLocalIsoDate(1), "11:00")}
              className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
            >
              Tomorrow 11 AM
            </button>
            <button
              type="button"
              onClick={() => applyPreset(toLocalIsoDate(3), "11:00")}
              className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 py-1.5 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
            >
              In 3 Days
            </button>
            <button
              type="button"
              onClick={() => applyPreset("", "")}
              className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
            >
              Clear
            </button>
          </div>

          <div className="mt-2.5 border-t border-[#f0edff] pt-2.5">
            <div className="flex gap-1.5">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#e3deff] px-2 py-1 text-[11px] font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-24 rounded-lg border border-[#e3deff] px-1.5 py-1 text-[11px] font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => applyPreset(date, time)}
              className="mt-2 w-full rounded-lg bg-[#5b45ff] py-1.5 text-[11px] font-bold text-white hover:bg-[#4338ca]"
            >
              Save Custom Date
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LeadTable({
  leads,
  loading,
  total,
  page,
  limit,
  onPageChange,
  onStatusChangeRequest,
  onFollowUpChange,
  onRemarkSave,
  onAiCall,
  callingLeadId,
  onOpenLead,
}: LeadTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
        <div className="space-y-2.5 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-[#f3f1ff]" />
          ))}
        </div>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e3deff] bg-white py-14 text-center shadow-sm">
        <p className="text-base font-extrabold text-[#151236]">No leads found</p>
        <p className="mt-1 text-xs font-medium text-[#5f5d7a]">
          Try clearing filters or click Quick Add Lead to add a buyer in 5 seconds.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
      {/* Mobile Touch Cards (< md) */}
      <div className="divide-y divide-[#f0edff] md:hidden">
        {leads.map((lead) => {
          const statusCfg = getStatusConfig(lead.status);
          const tempCfg = getTemperatureConfig(lead.temperature);
          const isCalling = callingLeadId === lead.id;
          const initials = lead.fullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          const titleText =
            lead.trackingProject ||
            lead.projectName ||
            lead.bhk ||
            "Property Enquiry";
          const locationText =
            lead.trackingLocation || lead.preferredLocation || lead.city;

          return (
            <div key={lead.id} className="space-y-3 p-3.5">
              {/* Top Row: Buyer Info + Quick Drawer */}
              <div className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenLead?.(lead)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-xs font-extrabold text-white shadow-sm">
                    {initials || "LD"}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold text-[#151236]">
                        {lead.fullName}
                      </span>
                      <span className="shrink-0 text-xs">{tempCfg.icon}</span>
                    </div>
                    <p className="text-xs font-semibold text-[#5f5d7a] tabular-nums">
                      {lead.mobile} · {getSourceLabel(lead.source)}
                    </p>
                  </div>
                </button>
                {onOpenLead && (
                  <button
                    type="button"
                    onClick={() => onOpenLead(lead)}
                    title="Quick Edit"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#e3deff] bg-[#f8f7ff] text-[#5b45ff]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Project + Budget Summary */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#5f5d7a]">
                <span className="rounded-md bg-[#f3f1ff] px-2 py-0.5 font-bold text-[#151236]">
                  {titleText}
                </span>
                {lead.budget && (
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-extrabold text-emerald-700">
                    {lead.budget}
                  </span>
                )}
                {locationText && <span>· {locationText}</span>}
              </div>

              {/* Stage + Follow-up Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={lead.status}
                  onChange={(e) =>
                    onStatusChangeRequest(lead.id, e.target.value, lead)
                  }
                  aria-label={`Stage for ${lead.fullName}`}
                  className={cn(
                    "flex-1 cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-bold focus:outline-none",
                    statusCfg.bgLight,
                    statusCfg.textColor,
                    statusCfg.border
                  )}
                >
                  {LEAD_PIPELINE.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <FollowUpCell lead={lead} onChange={onFollowUpChange} />
              </div>

              {/* Quick Note */}
              <RemarkCell
                initial={lead.lastStatusRemark || lead.notes}
                onSave={(remark) => onRemarkSave(lead.id, remark)}
              />

              {/* 1-Tap Mobile Action Bar */}
              <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                <a
                  href={`tel:${lead.mobile}`}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-[11px] font-bold text-emerald-700"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
                <a
                  href={whatsappHref(lead)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-white py-2 text-[11px] font-bold text-emerald-600"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WA
                </a>
                {onAiCall ? (
                  <button
                    type="button"
                    disabled={isCalling}
                    onClick={() => onAiCall(lead)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] py-2 text-[11px] font-bold text-[#5b45ff] disabled:opacity-60"
                  >
                    {isCalling ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                    AI
                  </button>
                ) : (
                  <span />
                )}
                <Link
                  href={`/crm/leads/${lead.id}`}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#e3deff] bg-white py-2 text-[11px] font-bold text-[#151236]"
                >
                  <Eye className="h-3.5 w-3.5" /> 360°
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#e3deff] bg-[#f8f7ff] text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
              <th className="px-4 py-3">Buyer</th>
              <th className="px-3 py-3">Requirement</th>
              <th className="px-3 py-3">Stage</th>
              <th className="px-3 py-3">Follow-up</th>
              <th className="px-3 py-3">Quick Note</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0edff]">
            {leads.map((lead) => {
              const statusCfg = getStatusConfig(lead.status);
              const tempCfg = getTemperatureConfig(lead.temperature);
              const isCalling = callingLeadId === lead.id;
              const initials = lead.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const titleText =
                lead.trackingProject ||
                lead.projectName ||
                lead.bhk ||
                "Property Enquiry";
              const locationText =
                lead.trackingLocation || lead.preferredLocation || lead.city;

              return (
                <tr
                  key={lead.id}
                  className="group transition-colors hover:bg-[#faf9ff]"
                >
                  {/* 1. Buyer */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenLead?.(lead)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-xs font-extrabold text-white shadow-sm"
                        title="Open quick panel"
                      >
                        {initials || "LD"}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {onOpenLead ? (
                            <button
                              type="button"
                              onClick={() => onOpenLead(lead)}
                              className="truncate text-left text-sm font-bold text-[#151236] hover:text-[#5b45ff]"
                            >
                              {lead.fullName}
                            </button>
                          ) : (
                            <Link
                              href={`/crm/leads/${lead.id}`}
                              className="truncate text-sm font-bold text-[#151236] hover:text-[#5b45ff]"
                            >
                              {lead.fullName}
                            </Link>
                          )}
                          <span
                            title={`Intent: ${tempCfg.label}`}
                            className="shrink-0 text-xs"
                          >
                            {tempCfg.icon}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5f5d7a] tabular-nums">
                          <span>{lead.mobile}</span>
                          <span className="text-[#c5c0e0]">·</span>
                          <span className="truncate">{getSourceLabel(lead.source)}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* 2. Requirement */}
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onOpenLead?.(lead)}
                      className="block max-w-[200px] text-left"
                    >
                      <p className="truncate text-xs font-bold text-[#151236] group-hover:text-[#5b45ff]">
                        {titleText}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] font-semibold text-[#5f5d7a]">
                        {lead.budget ? (
                          <span className="text-[#4338ca]">{lead.budget}</span>
                        ) : (
                          "Budget open"
                        )}
                        {locationText ? ` · ${locationText}` : ""}
                      </p>
                    </button>
                  </td>

                  {/* 3. Instant 1-Click Stage */}
                  <td className="px-3 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        onStatusChangeRequest(lead.id, e.target.value, lead)
                      }
                      aria-label={`Stage for ${lead.fullName}`}
                      className={cn(
                        "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#5b45ff]/25",
                        statusCfg.bgLight,
                        statusCfg.textColor,
                        statusCfg.border
                      )}
                    >
                      {LEAD_PIPELINE.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* 4. 1-Click Follow-up */}
                  <td className="px-3 py-3">
                    <FollowUpCell lead={lead} onChange={onFollowUpChange} />
                  </td>

                  {/* 5. Quick Note */}
                  <td className="px-3 py-3">
                    <RemarkCell
                      initial={lead.lastStatusRemark || lead.notes}
                      onSave={(remark) => onRemarkSave(lead.id, remark)}
                    />
                  </td>

                  {/* 6. 1-Click Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`tel:${lead.mobile}`}
                        title="Call buyer"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={whatsappHref(lead)}
                        target="_blank"
                        rel="noreferrer"
                        title="WhatsApp buyer"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                      {onAiCall && (
                        <button
                          type="button"
                          disabled={isCalling}
                          onClick={() => onAiCall(lead)}
                          title="Trigger AI Call"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] text-[#5b45ff] hover:bg-[#5b45ff] hover:text-white disabled:opacity-60"
                        >
                          {isCalling ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Bot className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                      {onOpenLead && (
                        <button
                          type="button"
                          onClick={() => onOpenLead(lead)}
                          title="Quick Edit Drawer"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#e3deff] bg-white text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Link
                        href={`/crm/leads/${lead.id}`}
                        title="Full 360° Profile"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-[#e3deff] bg-white text-[#5f5d7a] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-2 border-t border-[#e3deff] bg-[#f8f7ff] px-4 py-2.5 text-xs font-semibold text-[#5f5d7a] sm:flex-row">
        <span>
          Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} leads
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-white px-2.5 py-1 text-xs font-bold text-[#151236] hover:border-[#5b45ff] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <span className="px-2 font-bold text-[#151236] tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-white px-2.5 py-1 text-xs font-bold text-[#151236] hover:border-[#5b45ff] disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
