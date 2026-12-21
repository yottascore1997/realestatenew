"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Eye, Check, Bot, Sparkles, Loader2 } from "lucide-react";
import type { Lead } from "@/lib/leads/types";
import {
  LEAD_PIPELINE,
  getSourceLabel,
  getTemperatureConfig,
  getStatusConfig,
} from "@/lib/leads/constants";
import { cn } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";

interface LeadTableProps {
  leads: Lead[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  onStatusChangeRequest: (leadId: string, status: string, lead: Lead) => void;
  onFollowUpChange: (leadId: string, date: string, time?: string) => void;
  onRemarkSave: (leadId: string, notes: string) => void;
  onTrackingChange: (leadId: string, project: string, location: string) => void;
  onAiCall?: (lead: Lead) => Promise<void>;
  callingLeadId?: string | null;
}

function toDateInput(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

function toTimeInput(value?: string | null) {
  if (!value) return "";
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
  return "";
}

function RemarkCell({
  lead,
  onSave,
}: {
  lead: Lead;
  onSave: (id: string, notes: string) => void;
}) {
  const [val, setVal] = useState(lead.notes ?? "");
  const [saved, setSaved] = useState(false);
  const dirty = val !== (lead.notes ?? "");

  const commit = () => {
    if (!dirty) return;
    onSave(lead.id, val);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="min-w-[150px]">
      {lead.lastStatusRemark && (
        <p
          className="mb-1 line-clamp-1 text-[10px] font-medium text-[#5f5d7a]"
          title={lead.lastStatusRemark}
        >
          <span className="font-bold text-[#5b45ff]">Note:</span> {lead.lastStatusRemark}
        </p>
      )}
      <div className="relative flex items-center">
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          placeholder="Add remark..."
          className="h-8 w-full rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 pr-7 text-xs font-medium text-[#151236] outline-none transition placeholder:text-[#8c89a6] focus:border-[#5b45ff] focus:bg-white focus:ring-2 focus:ring-[#5b45ff]/15"
        />
        {saved ? (
          <Check className="absolute right-2 h-3.5 w-3.5 text-emerald-500" />
        ) : dirty ? (
          <span className="absolute right-2 h-1.5 w-1.5 rounded-full bg-[#5b45ff]" />
        ) : null}
      </div>
    </div>
  );
}

export function LeadTable({
  leads,
  page,
  totalPages,
  total,
  onPageChange,
  onStatusChangeRequest,
  onFollowUpChange,
  onRemarkSave,
  onTrackingChange,
  onAiCall,
  callingLeadId,
}: LeadTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1140px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#e3deff] bg-[#f8f7ff] text-left text-[11px] font-extrabold uppercase tracking-wider text-[#4f4b6e]">
              <th className="px-4 py-3">Buyer &amp; AI Intent</th>
              <th className="px-3 py-3">Project</th>
              <th className="px-3 py-3">Location</th>
              <th className="px-3 py-3">Source</th>
              <th className="px-3 py-3">Stage</th>
              <th className="px-3 py-3">Budget</th>
              <th className="px-3 py-3">Advisor</th>
              <th className="px-3 py-3">Follow-up</th>
              <th className="px-3 py-3">Remark</th>
              <th className="px-3 py-3 text-center">Quick Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const temp = getTemperatureConfig(lead.temperature);
              const status = getStatusConfig(lead.status);
              const initials = lead.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const isCalling = callingLeadId === lead.id;

              return (
                <tr
                  key={lead.id}
                  className="group border-b border-[#f0edff] transition-colors last:border-0 hover:bg-[#f8f7ff]"
                >
                  <td className="relative whitespace-nowrap px-4 py-2.5">
                    <span className="absolute left-0 top-1/2 h-0 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[#5b45ff] to-[#4338ca] transition-all duration-200 group-hover:h-3/5" />
                    <Link href={`/crm/leads/${lead.id}`} className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-xs font-extrabold text-white shadow-sm">
                        {initials || "LD"}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="max-w-[150px] truncate font-bold text-[#151236] transition-colors group-hover:text-[#5b45ff]">
                            {lead.fullName}
                          </p>
                          <span title={temp.label} className="text-xs">
                            {temp.icon}
                          </span>
                          {lead.aiScore != null && (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-[#ede9fe] px-1.5 py-0.5 text-[10px] font-extrabold text-[#4338ca] tabular-nums">
                              <Sparkles className="h-2.5 w-2.5" /> {Math.round(lead.aiScore)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-[#5f5d7a] tabular-nums">
                          {lead.mobile}
                          {lead.bhk ? ` · ${lead.bhk}` : ""}
                        </p>
                      </div>
                    </Link>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <input
                      defaultValue={lead.trackingProject || lead.projectName || ""}
                      onBlur={(e) =>
                        onTrackingChange(
                          lead.id,
                          e.target.value,
                          lead.trackingLocation || lead.preferredLocation || lead.city || ""
                        )
                      }
                      placeholder="Project..."
                      className="h-8 w-[124px] rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 text-xs font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
                    />
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <input
                      defaultValue={lead.trackingLocation || lead.preferredLocation || lead.city || ""}
                      onBlur={(e) =>
                        onTrackingChange(
                          lead.id,
                          lead.trackingProject || lead.projectName || "",
                          e.target.value
                        )
                      }
                      placeholder="Location..."
                      className="h-8 w-[120px] rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 text-xs font-medium text-[#4f4b6e] outline-none focus:border-[#5b45ff] focus:bg-white"
                    />
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="inline-flex rounded-lg border border-[#e3deff] bg-[#f3f1ff] px-2.5 py-0.5 text-[11px] font-bold text-[#4338ca]">
                      {getSourceLabel(lead.source)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <div className="relative inline-flex items-center">
                      <span
                        className={cn(
                          "pointer-events-none absolute left-2.5 h-2 w-2 rounded-full",
                          status.color
                        )}
                      />
                      <select
                        value={lead.status}
                        onChange={(e) => onStatusChangeRequest(lead.id, e.target.value, lead)}
                        className={cn(
                          "h-8 cursor-pointer appearance-none rounded-lg border pl-6 pr-3 text-xs font-bold outline-none transition-colors focus:ring-2 focus:ring-[#5b45ff]/20",
                          status.bgLight,
                          status.border,
                          status.textColor
                        )}
                      >
                        {LEAD_PIPELINE.map((s) => (
                          <option key={s.key} value={s.key} className="bg-white text-[#151236]">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5 text-xs font-extrabold text-[#151236] tabular-nums">
                    {lead.budget || "—"}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    {lead.agentName ? (
                      <span className="rounded-lg border border-[#e3deff] bg-white px-2.5 py-1 text-xs font-bold text-[#151236]">
                        {lead.agentName}
                      </span>
                    ) : (
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                        Unassigned
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <div className="flex flex-col gap-1">
                      <input
                        type="date"
                        value={toDateInput(lead.nextFollowUpDate)}
                        onChange={(e) =>
                          onFollowUpChange(
                            lead.id,
                            e.target.value,
                            lead.nextFollowUpTime ?? undefined
                          )
                        }
                        className="h-7 cursor-pointer rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 text-[11px] font-bold text-[#5b45ff] outline-none focus:border-[#5b45ff] focus:bg-white"
                      />
                      <input
                        type="time"
                        value={toTimeInput(lead.nextFollowUpTime)}
                        onChange={(e) =>
                          onFollowUpChange(
                            lead.id,
                            toDateInput(lead.nextFollowUpDate),
                            e.target.value
                          )
                        }
                        className="h-7 cursor-pointer rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 text-[11px] font-semibold text-[#4f4b6e] outline-none focus:border-[#5b45ff] focus:bg-white"
                      />
                    </div>
                    {lead.vcScheduledDate && (
                      <p className="mt-1 text-[10px] font-bold text-sky-700">
                        VC: {toDateInput(lead.vcScheduledDate)} {lead.vcScheduledTime}
                      </p>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <RemarkCell lead={lead} onSave={onRemarkSave} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      {onAiCall && (
                        <button
                          type="button"
                          disabled={isCalling}
                          onClick={() => onAiCall(lead)}
                          title="Trigger 30s AI Call"
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#f3f1ff] px-2.5 text-[11px] font-extrabold text-[#5b45ff] transition hover:bg-[#5b45ff] hover:text-white disabled:opacity-60"
                        >
                          {isCalling ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Bot className="h-3.5 w-3.5" />
                          )}
                          AI Call
                        </button>
                      )}
                      <Link
                        href={`/crm/leads/${lead.id}`}
                        title="Open 360° Lead Profile"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-[#e3deff] bg-white text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={`tel:${lead.mobile}`}
                        title={`Call ${lead.mobile}`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-[#e3deff] bg-white text-emerald-600 transition hover:border-emerald-500 hover:bg-emerald-50"
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {leads.length === 0 && (
        <div className="py-16 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl border border-[#d9d2ff] bg-[#f3f1ff]">
            <Eye className="h-6 w-6 text-[#5b45ff]" />
          </div>
          <p className="font-extrabold text-[#151236]">No leads matched</p>
          <p className="mt-1 text-xs font-medium text-[#5f5d7a]">
            Try clearing filters or capture a new lead
          </p>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} total={total} onPageChange={onPageChange} />
    </div>
  );
}
