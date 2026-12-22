"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  LayoutList,
  Columns3,
  Download,
  Upload,
  SlidersHorizontal,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Lead, LeadDashboardStats as LeadStatsType } from "@/lib/leads/types";
import {
  LEAD_SOURCES,
  LEAD_TEMPERATURES,
  getStatusConfig,
} from "@/lib/leads/constants";
import {
  LeadDashboardStats,
  STAT_FILTER_LABELS,
  type LeadStatFilter,
} from "@/components/leads/lead-dashboard-stats";
import { LeadRemindersBanner } from "@/components/leads/lead-reminders-banner";
import { LeadTable } from "@/components/leads/lead-table";
import { LeadKanban } from "@/components/leads/lead-kanban";
import { LeadStatusModal, type StatusUpdatePayload } from "@/components/leads/lead-status-modal";
import { LeadQuickDrawer } from "@/components/leads/lead-quick-drawer";
import { QuickAddLeadModal } from "@/components/leads/quick-add-lead-modal";
import { cn } from "@/lib/utils";

const QUICK_STAGE_TABS = [
  { key: "", label: "All" },
  { key: "NEW", label: "New" },
  { key: "INTERESTED", label: "Interested" },
  { key: "FOLLOW_UP", label: "Follow Up" },
  { key: "SITE_VISIT_SCHEDULED", label: "Site Visit" },
  { key: "NEGOTIATION", label: "Negotiation" },
  { key: "BOOKED", label: "Booked" },
] as const;

const EMPTY_STATS: LeadStatsType = {
  totalLeads: 0,
  todaysLeads: 0,
  todaysFollowUps: 0,
  overdueFollowUps: 0,
  hotLeads: 0,
  siteVisitsToday: 0,
  bookedTotal: 0,
  bookingsThisMonth: 0,
  lostLeads: 0,
  revenueGenerated: 0,
};

interface AgentOption {
  id: string;
  name: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 25;
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState<"list" | "board">("list");
  const [stats, setStats] = useState<LeadStatsType>(EMPTY_STATS);
  const [kanbanColumns, setKanbanColumns] = useState<Record<string, Lead[]>>({});
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [locations, setLocations] = useState<string[]>([]);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [temperatureFilter, setTemperatureFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [quickFilter, setQuickFilter] = useState<LeadStatFilter | null>(null);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);

  // Interactive drawers & modals
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [statusModal, setStatusModal] = useState<{
    leadId: string;
    status: string;
    lead: Lead;
  } | null>(null);

  const [callingLeadId, setCallingLeadId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const showToast = useCallback((msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 260);
    return () => clearTimeout(t);
  }, [search]);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/leads?dashboard=true");
      if (!res.ok) return;
      const d = await res.json();
      if (d.stats) setStats(d.stats);
      if (d.kanbanColumns) setKanbanColumns(d.kanbanColumns);
      if (d.statusCounts) setStatusCounts(d.statusCounts);
      if (d.filters?.agents) setAgents(d.filters.agents);
      if (d.filters?.locations) setLocations(d.filters.locations);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter) params.set("status", statusFilter);
      if (temperatureFilter) params.set("temperature", temperatureFilter);
      if (sourceFilter) params.set("source", sourceFilter);
      if (agentFilter) params.set("agentId", agentFilter);
      if (locationFilter) params.set("location", locationFilter);
      if (quickFilter) params.set("quickFilter", quickFilter);

      const res = await fetch(`/api/leads?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load leads");
      const d = await res.json();
      setLeads(d.leads ?? []);
      setTotal(d.total ?? 0);
    } catch {
      showToast("Could not load leads", "err");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    statusFilter,
    temperatureFilter,
    sourceFilter,
    agentFilter,
    locationFilter,
    quickFilter,
    showToast,
  ]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    const onVoiceLeadCreated = () => {
      fetchLeads();
      fetchDashboard();
    };
    window.addEventListener("crm:lead-created", onVoiceLeadCreated);
    return () => window.removeEventListener("crm:lead-created", onVoiceLeadCreated);
  }, [fetchLeads, fetchDashboard]);

  const patchLead = useCallback(
    async (leadId: string, body: Record<string, unknown>, successMsg?: string) => {
      try {
        const res = await fetch(`/api/leads/${leadId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || "Update failed");
        const updated: Lead = d.lead ?? d;
        setLeads((prev) => prev.map((l) => (l.id === leadId ? updated : l)));
        setDrawerLead((cur) => (cur?.id === leadId ? updated : cur));
        fetchDashboard();
        if (successMsg) showToast(successMsg);
        return updated;
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Update failed", "err");
        return null;
      }
    },
    [fetchDashboard, showToast]
  );

  // Instant 1-click stage change for daily workflow; modal only when VC details are needed
  const handleStatusChangeRequest = (leadId: string, status: string, lead: Lead) => {
    if (status === lead.status) return;
    if (status === "VC_SCHEDULED") {
      setStatusModal({ leadId, status, lead });
      return;
    }
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    patchLead(leadId, { status }, `Moved to ${getStatusConfig(status).label}`);
  };

  const handleStatusSave = async (data: StatusUpdatePayload) => {
    if (!statusModal) return;
    await patchLead(
      statusModal.leadId,
      {
        status: data.status,
        lastStatusRemark: data.remark,
        trackingProject: data.trackingProject,
        trackingLocation: data.trackingLocation,
        vcScheduledDate: data.vcScheduledDate,
        vcScheduledTime: data.vcScheduledTime,
      },
      `Moved to ${getStatusConfig(data.status).label}`
    );
    setStatusModal(null);
  };

  const handleFollowUpChange = (leadId: string, date: string, time: string) => {
    patchLead(
      leadId,
      {
        nextFollowUpDate: date || null,
        nextFollowUpTime: date && time ? time : null,
      },
      date ? `Follow-up scheduled for ${date}` : "Follow-up cleared"
    );
  };

  const handleRemarkSave = (leadId: string, remark: string) => {
    patchLead(leadId, { lastStatusRemark: remark }, "Note saved");
  };

  const handleAiCall = async (lead: Lead) => {
    setCallingLeadId(lead.id);
    try {
      const res = await fetch("/api/ai/calling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "AI call failed");
      showToast(`AI call triggered for ${lead.fullName}`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "AI call failed", "err");
    } finally {
      setCallingLeadId(null);
    }
  };

  const handleExport = () => {
    if (leads.length === 0) {
      showToast("No leads to export", "err");
      return;
    }
    const headers = ["Name", "Mobile", "Stage", "Intent", "Budget", "Project", "City", "Follow-up", "Note"];
    const rows = leads.map((l) => [
      l.fullName,
      l.mobile,
      l.status,
      l.temperature || "",
      l.budget || "",
      l.trackingProject || l.projectName || "",
      l.trackingLocation || l.preferredLocation || l.city || "",
      l.nextFollowUpDate ? l.nextFollowUpDate.slice(0, 10) : "",
      (l.lastStatusRemark || l.notes || "").replace(/"/g, '""'),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `triyards-leads-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeAdvancedCount =
    (sourceFilter ? 1 : 0) + (agentFilter ? 1 : 0) + (locationFilter ? 1 : 0);

  const hasAnyFilter =
    Boolean(debouncedSearch) ||
    Boolean(statusFilter) ||
    Boolean(temperatureFilter) ||
    Boolean(sourceFilter) ||
    Boolean(agentFilter) ||
    Boolean(locationFilter) ||
    Boolean(quickFilter);

  const clearAllFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("");
    setTemperatureFilter("");
    setSourceFilter("");
    setAgentFilter("");
    setLocationFilter("");
    setQuickFilter(null);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-20 right-3 z-50 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xl lg:bottom-5 lg:right-5",
            toast.type === "ok"
              ? "bg-[#151236] text-white"
              : "bg-rose-600 text-white"
          )}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-white" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Clean Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151236]">
            Lead Pipeline
          </h1>
          <p className="text-xs font-medium text-[#5f5d7a]">
            Click any buyer to call, change stage, add notes, or set a follow-up in 1 click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-[#e3deff] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
                view === "list"
                  ? "bg-[#5b45ff] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:text-[#151236]"
              )}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView("board")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
                view === "board"
                  ? "bg-[#5b45ff] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:text-[#151236]"
              )}
            >
              <Columns3 className="h-3.5 w-3.5" /> Board
            </button>
          </div>

          <Link
            href="/crm/leads/import"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3 text-xs font-bold text-[#151236] hover:border-[#5b45ff]"
          >
            <Upload className="h-3.5 w-3.5 text-[#5b45ff]" /> Import
          </Link>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3 text-xs font-bold text-[#151236] hover:border-[#5b45ff]"
          >
            <Download className="h-3.5 w-3.5 text-[#5b45ff]" /> Export
          </button>

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> Quick Add Lead
          </button>
        </div>
      </div>

      {/* Compact KPI Filter Pills */}
      <LeadDashboardStats
        stats={stats}
        activeFilter={quickFilter}
        onFilterChange={(f) => {
          setQuickFilter(f);
          setPage(1);
        }}
      />

      {/* Collapsible Follow-up Queue */}
      <LeadRemindersBanner />

      {/* Unified Filter & Stage Tab Strip */}
      <div className="space-y-2.5 rounded-2xl border border-[#e3deff] bg-white p-3 shadow-sm">
        {/* Stage Quick Tabs */}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
          {QUICK_STAGE_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count =
              tab.key === "" ? stats.totalLeads : statusCounts[tab.key];
            return (
              <button
                key={tab.key || "ALL"}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all",
                  active
                    ? "border-[#5b45ff] bg-[#5b45ff] text-white shadow-sm"
                    : "border-[#e3deff] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]/50"
                )}
              >
                <span>{tab.label}</span>
                {typeof count === "number" && count > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#5b45ff]"
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Single Search + Intent + More Filters Row */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8c89a6]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer name, phone, city or project..."
              className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] py-2 pl-8 pr-3 text-xs font-medium text-[#151236] placeholder-[#8c89a6] focus:border-[#5b45ff] focus:bg-white focus:outline-none"
            />
          </div>

          {/* 1-Click Intent Pills */}
          <div className="flex items-center gap-1 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-1">
            {LEAD_TEMPERATURES.map((t) => {
              const active = temperatureFilter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setTemperatureFilter(active ? "" : t.key);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-bold transition-all",
                    active
                      ? "bg-[#151236] text-white"
                      : "text-[#5f5d7a] hover:bg-white hover:text-[#151236]"
                  )}
                >
                  {t.icon} {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMoreFiltersOpen((v) => !v)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors",
              moreFiltersOpen || activeAdvancedCount > 0
                ? "border-[#5b45ff] bg-[#f3f1ff] text-[#4338ca]"
                : "border-[#e3deff] bg-white text-[#151236] hover:border-[#5b45ff]"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More Filters
            {activeAdvancedCount > 0 && (
              <span className="rounded-full bg-[#5b45ff] px-1.5 py-0.5 text-[10px] text-white">
                {activeAdvancedCount}
              </span>
            )}
          </button>

          {quickFilter && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-[11px] font-bold text-[#4338ca]">
              {STAT_FILTER_LABELS[quickFilter]}
              <button
                type="button"
                onClick={() => setQuickFilter(null)}
                className="hover:text-[#151236]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {hasAnyFilter && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-bold text-rose-600 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Optional Collapsible Advanced Filters */}
        {moreFiltersOpen && (
          <div className="grid grid-cols-1 gap-2 border-t border-[#f0edff] pt-2.5 sm:grid-cols-3">
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
            >
              <option value="">All Sources</option>
              {LEAD_SOURCES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              value={agentFilter}
              onChange={(e) => {
                setAgentFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
            >
              <option value="">All Advisors</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            <select
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Content */}
      {view === "list" ? (
        <LeadTable
          leads={leads}
          loading={loading}
          total={total}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onStatusChangeRequest={handleStatusChangeRequest}
          onFollowUpChange={handleFollowUpChange}
          onRemarkSave={handleRemarkSave}
          onAiCall={handleAiCall}
          callingLeadId={callingLeadId}
          onOpenLead={(lead) => setDrawerLead(lead)}
        />
      ) : (
        <LeadKanban
          columns={kanbanColumns}
          onStatusChangeRequest={handleStatusChangeRequest}
          onAiCall={handleAiCall}
          callingLeadId={callingLeadId}
          onOpenLead={(lead) => setDrawerLead(lead)}
        />
      )}

      {/* 5-second Quick Add Lead Modal */}
      <QuickAddLeadModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onCreated={(created) => {
          setQuickAddOpen(false);
          setLeads((prev) => [created, ...prev]);
          setTotal((t) => t + 1);
          fetchDashboard();
          showToast(`${created.fullName} added to pipeline`);
        }}
      />

      {/* Instant Right-Hand Quick Drawer */}
      <LeadQuickDrawer
        lead={drawerLead}
        onClose={() => setDrawerLead(null)}
        onUpdated={(updated) => {
          setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
          setDrawerLead(updated);
          fetchDashboard();
          showToast("Lead updated");
        }}
        onAiCall={handleAiCall}
        callingLeadId={callingLeadId}
      />

      {/* VC Scheduling Modal (only shown when moving to VC_SCHEDULED) */}
      {statusModal && (
        <LeadStatusModal
          open={Boolean(statusModal)}
          leadName={statusModal.lead.fullName}
          status={statusModal.status}
          initialProject={
            statusModal.lead.trackingProject || statusModal.lead.projectName || ""
          }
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
