"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Bot, Eye, Sparkles, MapPin, Loader2 } from "lucide-react";
import type { Lead } from "@/lib/leads/types";
import {
  KANBAN_COLUMNS,
  getPriorityConfig,
  getTemperatureConfig,
  getStatusConfig,
} from "@/lib/leads/constants";
import { cn } from "@/lib/utils";

interface LeadKanbanProps {
  columns: Record<string, Lead[]>;
  onStatusChangeRequest?: (leadId: string, status: string, lead: Lead) => void;
  onAiCall?: (lead: Lead) => Promise<void>;
  callingLeadId?: string | null;
  onOpenLead?: (lead: Lead) => void;
}

export function LeadKanban({
  columns,
  onStatusChangeRequest,
  onAiCall,
  callingLeadId,
  onOpenLead,
}: LeadKanbanProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const handleDrop = (status: string) => {
    if (!dragging || !onStatusChangeRequest) {
      setDragging(null);
      setOver(null);
      return;
    }
    const lead = Object.values(columns).flat().find((l) => l.id === dragging);
    if (lead && lead.status !== status) onStatusChangeRequest(lead.id, status, lead);
    setDragging(null);
    setOver(null);
  };

  return (
    <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-4 sm:snap-none sm:gap-4">
      {KANBAN_COLUMNS.map((col) => {
        const leads = columns[col.key] ?? [];
        const cfg = getStatusConfig(col.key);

        return (
          <div
            key={col.key}
            className="min-w-[82vw] flex-1 snap-start sm:min-w-[290px]"
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col.key);
            }}
            onDragLeave={() => setOver((o) => (o === col.key ? null : o))}
            onDrop={() => handleDrop(col.key)}
          >
            <div className="mb-3 flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", cfg.color)} />
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#151236]">
                  {col.label}
                </h3>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums",
                  cfg.bgLight,
                  cfg.textColor
                )}
              >
                {leads.length}
              </span>
            </div>

            <div
              className={cn(
                "min-h-[260px] space-y-2.5 rounded-2xl border-2 border-dashed p-2.5 transition-colors",
                over === col.key
                  ? "border-[#5b45ff] bg-[#ede9fe]/70"
                  : "border-[#e3deff] bg-[#f8f7ff]"
              )}
            >
              {leads.map((lead) => {
                const priority = getPriorityConfig(lead.priority);
                const temp = getTemperatureConfig(lead.temperature);
                const initials = lead.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const isCalling = callingLeadId === lead.id;

                return (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={() => setDragging(lead.id)}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                    }}
                    className={cn(
                      "group relative cursor-grab overflow-hidden rounded-xl border border-[#e3deff] bg-white p-3.5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5b45ff]/60 hover:shadow-md active:cursor-grabbing",
                      dragging === lead.id && "rotate-1 opacity-60"
                    )}
                  >
                    <span className={cn("absolute left-0 top-0 h-full w-1", cfg.color)} />

                    <div className="flex items-start justify-between gap-2">
                      {onOpenLead ? (
                        <button
                          type="button"
                          onClick={() => onOpenLead(lead)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-[11px] font-extrabold text-white">
                            {initials || "LD"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#151236] transition-colors group-hover:text-[#5b45ff]">
                              {lead.fullName}
                            </p>
                            <p className="text-[11px] font-semibold text-[#5f5d7a] tabular-nums">
                              {lead.mobile}
                            </p>
                          </div>
                        </button>
                      ) : (
                        <Link href={`/crm/leads/${lead.id}`} className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-[11px] font-extrabold text-white">
                            {initials || "LD"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#151236] transition-colors group-hover:text-[#5b45ff]">
                              {lead.fullName}
                            </p>
                            <p className="text-[11px] font-semibold text-[#5f5d7a] tabular-nums">
                              {lead.mobile}
                            </p>
                          </div>
                        </Link>
                      )}
                      <div className="flex shrink-0 items-center gap-1 text-xs">
                        <span title="Priority">{priority.icon}</span>
                        <span title="Temperature">{temp.icon}</span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {lead.budget && (
                        <span className="rounded-md border border-[#d9d2ff] bg-[#f3f1ff] px-2 py-0.5 text-[11px] font-extrabold text-[#4338ca] tabular-nums">
                          {lead.budget}
                        </span>
                      )}
                      {lead.aiScore != null && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                          <Sparkles className="h-2.5 w-2.5" /> AI {Math.round(lead.aiScore)}
                        </span>
                      )}
                    </div>

                    {(lead.trackingProject || lead.projectName || lead.preferredLocation || lead.city) && (
                      <p className="mt-2 flex items-center gap-1 truncate text-[11px] font-medium text-[#5f5d7a]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#5b45ff]" />
                        <span className="truncate">
                          {lead.trackingProject || lead.projectName || "Project"}
                          {(lead.trackingLocation || lead.preferredLocation || lead.city) &&
                            ` · ${lead.trackingLocation || lead.preferredLocation || lead.city}`}
                        </span>
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-[#f0edff] pt-2.5">
                      <span className="truncate text-[11px] font-bold text-[#4f4b6e]">
                        {lead.agentName || "Unassigned"}
                      </span>
                      <div className="flex items-center gap-1">
                        {onAiCall && (
                          <button
                            type="button"
                            disabled={isCalling}
                            onClick={() => onAiCall(lead)}
                            title="Trigger 30s AI Call"
                            className="inline-flex h-7 items-center gap-1 rounded-md bg-[#f3f1ff] px-2 text-[10px] font-extrabold text-[#5b45ff] hover:bg-[#5b45ff] hover:text-white"
                          >
                            {isCalling ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Bot className="h-3 w-3" />
                            )}
                            AI
                          </button>
                        )}
                        <a
                          href={`tel:${lead.mobile}`}
                          title="Direct Call"
                          className="grid h-7 w-7 place-items-center rounded-md border border-[#e3deff] text-emerald-600 hover:bg-emerald-50"
                        >
                          <Phone className="h-3 w-3" />
                        </a>
                        <Link
                          href={`/crm/leads/${lead.id}`}
                          title="360° Profile"
                          className="grid h-7 w-7 place-items-center rounded-md border border-[#e3deff] text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                        >
                          <Eye className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
              {leads.length === 0 && (
                <p className="py-10 text-center text-xs font-semibold text-[#8c89a6]">
                  Drop leads here
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
