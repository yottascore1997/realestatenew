"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  LayoutList,
  Columns3,
  Upload,
  Search,
  Download,
  X,
  Bot,
  CheckCircle2,
  Flame,
  Sparkles,
} from "lucide-react";
import {
  LeadDashboardStats,
  STAT_FILTER_LABELS,
  type LeadStatFilter,
} from "@/components/leads/lead-dashboard-stats";
import { LeadTable } from "@/components/leads/lead-table";
import { LeadKanban } from "@/components/leads/lead-kanban";
import { LeadRemindersBanner } from "@/components/leads/lead-reminders-banner";
import { LeadStatusModal, type StatusUpdatePayload } from "@/components/leads/lead-status-modal";
import { LeadImportModal } from "@/components/leads/lead-import-modal";
import { CitySelect } from "@/components/leads/city-select";
import {
  LEAD_PIPELINE,
  LEAD_SOURCES,
  LEAD_TEMPERATURES,
  KANBAN_COLUMNS,
} from "@/lib/leads/constants";
import { cn } from "@/lib/utils";
import type { Lead } from "@/lib/leads/types";
import type { LeadDashboardStats as StatsType } from "@/lib/leads/types";

const PAGE_SIZE = 10;

export default function LeadsPage() {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [temperatureFilter, setTemperatureFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [quickFilter, setQuickFilter] = useState<LeadStatFilter | null>(null);
  const [page, setPage] = useState(1);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState<StatsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [statusModal, setStatusModal] = useState<{
    leadId: string;
    status: string;
    lead: Lead;
  } | null>(null);

  const [callingLeadId, setCallingLeadId] = useState<string | null>(null);
  const [aiToast, setAiToast] = useState<string | null>(null);

  const loadLeads = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(view === "kanban" ? 50 : PAGE_SIZE),
    });
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (sourceFilter) params.set("source", sourceFilter);
    if (temperatureFilter) params.set("temperature", temperatureFilter);
    if (locationFilter) params.set("location", locationFilter);
    if (quickFilter && quickFilter !== "all") params.set("quickFilter", quickFilter);

    return fetch(`/api/leads?${params}`).then((r) => {
      if (!r.ok) throw new Error("Failed to load leads");
      return r.json();
    });
  }, [page, view, search, statusFilter, sourceFilter, temperatureFilter, locationFilter, quickFilter]);

  const refresh = useCallback(() => {
    setLoading(true);
    Promise.all([
      loadLeads(),
      fetch("/api/leads?dashboard=true").then((r) => r.json()),
    ])
      .then(([data, statsData]) => {
        setLeads(data.leads ?? data);
        setTotal(data.total ?? (data.leads ?? data).length);
        setTotalPages(data.totalPages ?? 1);
        setStats(statsData);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [loadLeads]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sourceFilter, temperatureFilter, locationFilter, quickFilter]);

  const handleQuickFilterChange = (filter: LeadStatFilter | null) => {
    setQuickFilter(filter);
    if (filter) {
      setStatusFilter("");
      setView("list");
    }
  };

  const kanbanData = useMemo(() => {
    const columns: Record<string, Lead[]> = {};
    KANBAN_COLUMNS.forEach((s) => {
      columns[s.key] = leads.filter((l) => l.status === s.key);
    });
    return columns;
  }, [leads]);

  const patchLead = async (leadId: string, data: Record<string, unknown>) => {
    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

  const handleStatusChangeRequest = (leadId: string, status: string, lead: Lead) => {
    if (status === lead.status) return;
    setStatusModal({ leadId, status, lead });
  };

  const handleStatusSave = async (payload: StatusUpdatePayload) => {
    if (!statusModal) return;
    const { leadId } = statusModal;
    const body: Record<string, unknown> = {
      status: payload.status,
      lastStatusRemark: payload.remark || null,
      trackingProject: payload.trackingProject || null,
      trackingLocation: payload.trackingLocation || null,
    };
    if (payload.remark) body.notes = payload.remark;
    if (payload.status === "VC_SCHEDULED" && payload.vcScheduledDate) {
      body.vcScheduledDate = new Date(payload.vcScheduledDate).toISOString();
      body.vcScheduledTime = payload.vcScheduledTime;
    }
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status: payload.status,
              lastStatusRemark: payload.remark,
              trackingProject: payload.trackingProject,
              trackingLocation: payload.trackingLocation,
              notes: payload.remark || l.notes,
              vcScheduledDate: body.vcScheduledDate as string | undefined,
              vcScheduledTime: payload.vcScheduledTime,
            }
          : l
      )
    );
    setStatusModal(null);
    await patchLead(leadId, body);
  };

  const handleKanbanDrop = (leadId: string, status: string, lead: Lead) => {
    handleStatusChangeRequest(leadId, status, lead);
  };

  const handleFollowUpChange = async (leadId: string, date: string, time?: string) => {
    const iso = date ? new Date(date).toISOString() : null;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              nextFollowUpDate: iso,
              nextFollowUpTime: time ?? l.nextFollowUpTime,
            }
          : l
      )
    );
    await patchLead(leadId, {
      nextFollowUpDate: iso,
      ...(time !== undefined ? { nextFollowUpTime: time || null } : {}),
    });
  };

  const handleTrackingChange = async (leadId: string, project: string, location: string) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              trackingProject: project,
              trackingLocation: location,
            }
          : l
      )
    );
    await patchLead(leadId, {
      trackingProject: project || null,
      trackingLocation: location || null,
    });
  };

  const handleRemarkSave = async (leadId: string, notes: string) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, notes } : l)));
    await patchLead(leadId, { notes });
  };

  const handleAiCall = async (lead: Lead) => {
    setCallingLeadId(lead.id);
    setAiToast(null);
    try {
      const res = await fetch("/api/ai/calling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          leadName: lead.fullName,
          phone: lead.mobile,
          triggerType: "MANUAL",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiToast(
          `AI Calling Agent triggered for ${lead.fullName} (${lead.mobile}) — logged in timeline!`
        );
        refresh();
      }
    } finally {
      setCallingLeadId(null);
    }
  };

  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      if (sourceFilter) params.set("source", sourceFilter);
      if (temperatureFilter) params.set("temperature", temperatureFilter);
      if (locationFilter) params.set("location", locationFilter);
      const res = await fetch(`/api/leads?${params}`);
      const data = await res.json();
      const rows: Lead[] = Array.isArray(data) ? data : data.leads ?? [];

      const headers = [
        "Name",
        "Mobile",
        "Email",
        "Source",
        "Status",
        "Budget",
        "Agent",
        "Location",
        "Follow-up Date",
        "Temperature",
        "Priority",
        "Remark",
        "Created At",
      ];
      const esc = (v: unknown) => {
        const s = v == null ? "" : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const lines = [headers.join(",")];
      rows.forEach((l) => {
        lines.push(
          [
            l.fullName,
            l.mobile,
            l.email ?? "",
            l.source,
            l.status,
            l.budget ?? "",
            l.agentName ?? "",
            l.preferredLocation ?? l.city ?? "",
            l.nextFollowUpDate ? new Date(l.nextFollowUpDate).toLocaleDateString("en-IN") : "",
            l.temperature,
            l.priority,
            l.notes ?? "",
            l.createdAt ? new Date(l.createdAt).toLocaleDateString("en-IN") : "",
          ]
            .map(esc)
            .join(",")
        );
      });

      const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const hasAnyFilter = Boolean(
    search || statusFilter || sourceFilter || temperatureFilter || locationFilter || quickFilter
  );

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center text-sm font-bold text-rose-700">
        Database error: {error}. Please check your connection and try refreshing.
      </div>
    );
  }

  if (loading && leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d9d2ff] border-t-[#5b45ff]" />
        <p className="mt-4 text-sm font-bold text-[#5f5d7a]">Loading lead pipeline...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Futuristic Bright Editorial Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              <Sparkles className="h-3 w-3" /> Smart Pipeline
            </span>
            <span className="rounded-full bg-[#151236] px-2.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
              {total} Leads
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#151236] sm:text-[26px]">
            Lead <span className="text-[#5b45ff]">Management</span>
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Track inquiries, inline remarks, AI 30-second callbacks &amp; stage progression
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-1">
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                view === "list"
                  ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:text-[#151236]"
              )}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                view === "kanban"
                  ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:text-[#151236]"
              )}
            >
              <Columns3 className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" /> {exporting ? "Exporting..." : "Export"}
          </button>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
          >
            <Upload className="h-3.5 w-3.5" /> Import
          </button>

          <Link
            href="/crm/ai-agents"
            className="flex items-center gap-1.5 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3.5 py-2 text-xs font-extrabold text-[#4338ca] transition hover:bg-[#e7e2ff]"
          >
            <Bot className="h-3.5 w-3.5" /> AI Suite
          </Link>

          <Link
            href="/crm/leads/new"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Add Lead
          </Link>
        </div>
      </div>

      {aiToast && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {aiToast}
          </span>
          <button type="button" onClick={() => setAiToast(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {stats && (
        <LeadDashboardStats
          stats={stats}
          activeFilter={quickFilter}
          onFilterChange={handleQuickFilterChange}
        />
      )}

      {quickFilter && (
        <div className="flex items-center gap-2 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3.5 py-2 text-xs">
          <span className="font-semibold text-[#151236]">
            Active Quick Filter:{" "}
            <span className="font-extrabold text-[#5b45ff]">{STAT_FILTER_LABELS[quickFilter]}</span>
            <span className="ml-1 tabular-nums text-[#5f5d7a]">({total})</span>
          </span>
          <button
            type="button"
            onClick={() => setQuickFilter(null)}
            className="ml-auto flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4338ca] hover:bg-[#5b45ff] hover:text-white"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        </div>
      )}

      <LeadRemindersBanner />

      {/* Futuristic Filter & Temperature Bar */}
      <div className="space-y-3 rounded-2xl border border-[#e3deff] bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b45ff]" />
            <input
              placeholder="Search name, mobile, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] pl-10 pr-4 text-xs font-medium text-[#151236] outline-none transition placeholder:text-[#8c89a6] focus:border-[#5b45ff] focus:bg-white focus:ring-2 focus:ring-[#5b45ff]/15"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 cursor-pointer rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff]"
          >
            <option value="">All Stages</option>
            {LEAD_PIPELINE.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-10 cursor-pointer rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff]"
          >
            <option value="">All Sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>

          <CitySelect value={locationFilter} onChange={setLocationFilter} placeholder="All Cities" />

          {hasAnyFilter && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("");
                setSourceFilter("");
                setTemperatureFilter("");
                setLocationFilter("");
                setQuickFilter(null);
              }}
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Temperature Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#f0edff] pt-2.5">
          <span className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5f5d7a]">
            <Flame className="h-3.5 w-3.5 text-orange-500" /> Intent:
          </span>
          <button
            type="button"
            onClick={() => setTemperatureFilter("")}
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-bold transition",
              !temperatureFilter
                ? "bg-[#151236] text-white"
                : "border border-[#e3deff] bg-[#f8f7ff] text-[#4f4b6e] hover:border-[#5b45ff]"
            )}
          >
            All
          </button>
          {LEAD_TEMPERATURES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTemperatureFilter(temperatureFilter === t.key ? "" : t.key)}
              className={cn(
                "rounded-full px-3 py-1 text-[11px] font-bold transition",
                temperatureFilter === t.key
                  ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                  : "border border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]"
              )}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {view === "list" ? (
        <LeadTable
          leads={leads}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          onStatusChangeRequest={handleStatusChangeRequest}
          onFollowUpChange={handleFollowUpChange}
          onRemarkSave={handleRemarkSave}
          onTrackingChange={handleTrackingChange}
          onAiCall={handleAiCall}
          callingLeadId={callingLeadId}
        />
      ) : (
        <LeadKanban
          columns={kanbanData}
          onStatusChangeRequest={handleKanbanDrop}
          onAiCall={handleAiCall}
          callingLeadId={callingLeadId}
        />
      )}

      <LeadImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={refresh} />

      {statusModal && (
        <LeadStatusModal
          open
          leadName={statusModal.lead.fullName}
          status={statusModal.status}
          initialProject={statusModal.lead.trackingProject || statusModal.lead.projectName || ""}
          initialLocation={
            statusModal.lead.trackingLocation ||
            statusModal.lead.preferredLocation ||
            statusModal.lead.city ||
            ""
          }
          onClose={() => setStatusModal(null)}
          onSave={handleStatusSave}
        />
      )}
    </div>
  );
}
