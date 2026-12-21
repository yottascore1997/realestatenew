"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Send,
  CheckCheck,
  Eye,
  XCircle,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  FileText,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CAMPAIGN_STATUS_LABELS, pct } from "@/lib/whatsapp/constants";
import { cn } from "@/lib/utils";

interface DashboardData {
  stats: {
    totalContacts: number;
    messagesSent: number;
    delivered: number;
    read: number;
    failed: number;
    deliveryRate: string;
    readRate: string;
    creditsRemaining: number;
    creditsTotal: number;
    demoMode: boolean;
  };
  recentCampaigns: {
    id: string;
    name: string;
    date: string;
    recipients: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    status: string;
  }[];
}

function WaStatCard({
  label,
  value,
  sub,
  icon: Icon,
  topBar,
  iconBg,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: typeof Users;
  topBar: string;
  iconBg: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#5b45ff]/50">
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", topBar)} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#151236] tabular-nums">{value}</p>
          {sub && <p className="mt-1 text-xs font-semibold text-[#5b45ff] tabular-nums">{sub}</p>}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
            iconBg
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/whatsapp/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d9d2ff] border-t-[#5b45ff]" />
        <p className="mt-3 text-sm font-bold text-[#5f5d7a]">Loading WhatsApp dashboard...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#e3deff] bg-white p-10 text-center text-sm font-bold text-[#5f5d7a]">
        Unable to load WhatsApp overview. Please refresh.
      </div>
    );
  }

  const { stats, recentCampaigns } = data;
  const creditPercent = Math.min(
    100,
    stats.creditsTotal > 0 ? Math.round((stats.creditsRemaining / stats.creditsTotal) * 100) : 0
  );

  return (
    <div className="space-y-5">
      {stats.demoMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d9d2ff] bg-[#f8f7ff] px-4 py-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#151236] sm:text-sm">
                Simulation Mode Active — Connect Provider Anytime
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
                Messages are simulated cleanly for testing. Add your Meta Cloud API / Interakt / WATI token in{" "}
                <Link href="/crm/whatsapp/settings" className="font-bold text-[#5b45ff] underline">
                  API &amp; Settings
                </Link>{" "}
                when ready to go live.
              </p>
            </div>
          </div>
          <Link
            href="/crm/whatsapp/settings"
            className="inline-flex items-center gap-1 rounded-xl border border-[#d9d2ff] bg-white px-3 py-1.5 text-xs font-bold text-[#4338ca] hover:bg-[#5b45ff] hover:text-white"
          >
            Connect Provider <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* 5 High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <WaStatCard
          label="Total Contacts"
          value={stats.totalContacts.toLocaleString("en-IN")}
          sub="Synced CRM leads"
          icon={Users}
          topBar="from-[#5b45ff] to-[#4338ca]"
          iconBg="from-[#5b45ff] to-[#4338ca]"
        />
        <WaStatCard
          label="Messages Sent"
          value={stats.messagesSent.toLocaleString("en-IN")}
          icon={Send}
          topBar="from-sky-500 to-indigo-600"
          iconBg="from-sky-500 to-indigo-600"
        />
        <WaStatCard
          label="Delivered"
          value={stats.delivered.toLocaleString("en-IN")}
          sub={`${stats.deliveryRate} rate`}
          icon={CheckCheck}
          topBar="from-emerald-500 to-teal-600"
          iconBg="from-emerald-500 to-teal-600"
        />
        <WaStatCard
          label="Read"
          value={stats.read.toLocaleString("en-IN")}
          sub={`${stats.readRate} open rate`}
          icon={Eye}
          topBar="from-amber-500 to-orange-500"
          iconBg="from-amber-500 to-orange-500"
        />
        <WaStatCard
          label="Failed"
          value={stats.failed.toLocaleString("en-IN")}
          icon={XCircle}
          topBar="from-rose-500 to-pink-600"
          iconBg="from-rose-500 to-pink-600"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Recent Campaigns */}
        <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-[#151236] sm:text-lg">Recent Campaigns</h3>
              <p className="text-xs font-medium text-[#5f5d7a]">Latest bulk WhatsApp blasts &amp; conversion delivery</p>
            </div>
            <Link
              href="/crm/whatsapp/campaigns"
              className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] transition hover:bg-[#5b45ff] hover:text-white"
            >
              View All <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e3deff] bg-[#f8f7ff] text-[11px] font-extrabold uppercase tracking-wider text-[#4f4b6e]">
                  <th className="rounded-l-lg px-3 py-2.5">Campaign</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Recipients</th>
                  <th className="px-3 py-2.5">Delivered</th>
                  <th className="px-3 py-2.5">Read</th>
                  <th className="rounded-r-lg px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs font-semibold text-[#5f5d7a]">
                      No campaigns yet.{" "}
                      <Link href="/crm/whatsapp/campaigns/new" className="font-bold text-[#5b45ff] underline">
                        Create your first blast
                      </Link>
                    </td>
                  </tr>
                ) : (
                  recentCampaigns.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-[#f0edff] transition last:border-0 hover:bg-[#f8f7ff]"
                    >
                      <td className="px-3 py-3 font-bold text-[#151236]">{c.name}</td>
                      <td className="px-3 py-3 text-xs font-medium text-[#5f5d7a]">
                        {new Date(c.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td className="px-3 py-3 text-xs font-bold text-[#151236] tabular-nums">
                        {c.recipients.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-3 text-xs font-bold text-emerald-700 tabular-nums">
                        {pct(c.delivered, c.sent || c.recipients)}
                      </td>
                      <td className="px-3 py-3 text-xs font-bold text-[#5b45ff] tabular-nums">
                        {pct(c.read, c.sent || c.recipients)}
                      </td>
                      <td className="px-3 py-3">
                        <Badge
                          variant={
                            c.status === "COMPLETED"
                              ? "success"
                              : c.status === "FAILED"
                                ? "danger"
                                : "info"
                          }
                        >
                          {CAMPAIGN_STATUS_LABELS[c.status] ?? c.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Credits & Quick Launchpad */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#151236]">Messaging Credits</h3>
              <span className="rounded-full bg-[#f3f1ff] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5b45ff] tabular-nums">
                {creditPercent}%
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#5f5d7a]">Remaining Quota</span>
                <span className="font-extrabold text-[#151236] tabular-nums">
                  {stats.creditsRemaining.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#e6e1fb]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b45ff] to-[#10b981]"
                  style={{ width: `${creditPercent}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] font-semibold text-[#5f5d7a] tabular-nums">
                {stats.creditsRemaining.toLocaleString("en-IN")} /{" "}
                {stats.creditsTotal.toLocaleString("en-IN")} credits available
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <Link
              href="/crm/whatsapp/campaigns/new"
              className="flex items-center justify-between rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-3 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/20 transition hover:brightness-110"
            >
              <span className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Launch New Campaign
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/crm/whatsapp/contacts"
              className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-4 py-2.5 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#5b45ff]" /> Synced CRM Contacts
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/crm/whatsapp/templates"
              className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-4 py-2.5 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
            >
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#5b45ff]" /> Message Templates
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/crm/ai-agents"
              className="flex items-center justify-between rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-4 py-2.5 text-xs font-bold text-[#4338ca] transition hover:bg-[#e7e2ff]"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" /> Open 4-Agent AI Suite
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
