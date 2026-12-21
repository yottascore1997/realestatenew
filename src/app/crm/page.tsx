"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Handshake,
  Building2,
  CheckCircle,
  IndianRupee,
  Plus,
  TrendingUp,
  Wallet,
  CalendarCheck,
  FolderKanban,
  ArrowUpRight,
  BarChart3,
} from "lucide-react";
import { StatCard } from "@/components/crm/stat-card";
import { SalesChart } from "@/components/crm/sales-chart";
import { LeadSourcesChart } from "@/components/crm/lead-sources-chart";
import { DealPipeline } from "@/components/crm/deal-pipeline";
import { RecentLeads } from "@/components/crm/recent-leads";
import { RecentProperties } from "@/components/crm/recent-properties";
import { UpcomingActivities } from "@/components/crm/upcoming-activities";
import { AiCommandWidget } from "@/components/crm/ai-command-widget";
import {
  MonthlyFinancialChart,
  CityDemandChart,
  LeadHealthAndMixCard,
  AgentLeaderboardCard,
  type MonthlyFinancialPoint,
  type CityDemandPoint,
  type LeadTempPoint,
  type PropertyMixPoint,
  type AgentRow,
} from "@/components/crm/analytics-charts";
import { formatINR } from "@/lib/utils";

interface DashboardData {
  stats: {
    totalLeads: number;
    activeDeals: number;
    totalProperties: number;
    closedDeals: number;
    totalRevenue: number;
    trends: {
      leads: number;
      deals: number;
      properties: number;
      closed: number;
      revenue: number;
    };
  };
  kpis?: {
    conversionRate: number;
    pipelineValue: number;
    avgDealSize: number;
    paymentsCollected: number;
    totalBookings: number;
    totalProjects: number;
    scheduledVisits: number;
  };
  salesChart: { date: string; thisMonth: number; lastMonth: number }[];
  leadSources: { name: string; value: number; color: string; count: number }[];
  sourceTotal: number;
  pipeline: { stage: string; label: string; count: number; value: number; percent: number }[];
  recentLeads: { id: string; name: string; email: string; status: string; budget: string }[];
  recentProperties: {
    id: string;
    title: string;
    address: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    sqft: number | null;
    image: string;
    status: string;
  }[];
  upcomingActivities: {
    id: string;
    title: string;
    subtitle: string;
    time: string;
    type: "PROPERTY_SHOWING" | "CLIENT_MEETING" | "FOLLOW_UP_CALL" | "DOCUMENT_SIGNING";
  }[];
  monthlyFinancials?: MonthlyFinancialPoint[];
  leadTemperatures?: LeadTempPoint[];
  cityDemand?: CityDemandPoint[];
  propertyMix?: PropertyMixPoint[];
  agentLeaderboard?: AgentRow[];
}

export default function CrmDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load dashboard");
        return res.json();
      })
      .then((json: DashboardData) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-44 animate-pulse rounded-2xl bg-[#1a1546]/15" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl border border-[#e3deff] bg-white" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-xl border border-[#e3deff] bg-white lg:col-span-2" />
          <div className="h-80 animate-pulse rounded-xl border border-[#e3deff] bg-white" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-[#e3deff] bg-white p-8 text-center">
        <BarChart3 className="h-10 w-10 text-[#5b45ff]" />
        <h2 className="mt-3 text-lg font-extrabold text-[#151236]">Unable to load analytics</h2>
        <p className="mt-1 text-sm font-medium text-[#5f5d7a]">
          Please refresh or verify your CRM database connection.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#5b45ff]/25"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats } = data;
  const kpis = data.kpis ?? {
    conversionRate: 0,
    pipelineValue: 0,
    avgDealSize: 0,
    paymentsCollected: 0,
    totalBookings: 0,
    totalProjects: 0,
    scheduledVisits: 0,
  };

  const HERO_HOME_IMAGE =
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=90";

  return (
    <div className="space-y-5">
      {/* Sleek Light Editorial Command Header + Compact Metrics */}
      <section className="space-y-3.5">
        <div className="relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
          {/* Right-aligned luxury home photo smoothly fading into clean white */}
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_HOME_IMAGE}
              alt="Luxury Architectural Home"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/30 via-transparent to-transparent" />
          </div>

          <div className="relative flex flex-col justify-between gap-4 p-5 sm:px-6 sm:py-5 md:max-w-[66%]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                <BarChart3 className="h-3 w-3" />
                Command Center
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#151236] sm:text-[28px]">
                Executive CRM <span className="text-[#5b45ff]">Analytics</span>
              </h1>
              <p className="mt-1 text-xs font-medium text-[#5f5d7a] sm:text-sm">
                Real-time revenue velocity, buyer demand &amp; team performance
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/crm/leads/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
              >
                <Plus className="h-4 w-4" /> Add Lead
              </Link>
              <Link
                href="/crm/finance"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white/90 px-3.5 py-2 text-xs font-bold text-[#151236] shadow-sm backdrop-blur-sm transition hover:border-[#5b45ff]/40 hover:text-[#5b45ff]"
              >
                Finance <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/crm/finance/bookings"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white/90 px-3.5 py-2 text-xs font-bold text-[#151236] shadow-sm backdrop-blur-sm transition hover:border-[#5b45ff]/40 hover:text-[#5b45ff]"
              >
                Bookings <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Slim Secondary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm">
            <div>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">Pipeline Value</p>
              <p className="text-base font-extrabold text-[#151236] tabular-nums">
                {formatINR(kpis.pipelineValue)}
              </p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3f1ff] text-[#5b45ff]">
              <Handshake className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm">
            <div>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">Conversion Rate</p>
              <p className="text-base font-extrabold text-[#151236] tabular-nums">
                {kpis.conversionRate}%
              </p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm">
            <div>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">Collections</p>
              <p className="text-base font-extrabold text-[#151236] tabular-nums">
                {formatINR(kpis.paymentsCollected)}
              </p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Wallet className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm">
            <div>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">Scheduled Visits</p>
              <p className="text-base font-extrabold text-[#151236] tabular-nums">
                {kpis.scheduledVisits}
              </p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#e3deff] bg-white px-3.5 py-2.5 shadow-sm sm:col-span-1">
            <div>
              <p className="text-[11px] font-semibold text-[#5f5d7a]">Active Projects</p>
              <p className="text-base font-extrabold text-[#151236] tabular-nums">
                {kpis.totalProjects}
              </p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FolderKanban className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Owner Daily AI Pulse (Today's Leads, Qualified, Visits Booked, Missed Visits Recall) */}
      <AiCommandWidget />

      {/* Primary KPI Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          trend={stats.trends.leads}
          subtitle={`${kpis.conversionRate}% conversion rate`}
          icon={Users}
          variant="violet"
          delay={0}
        />
        <StatCard
          title="Active Deals"
          value={stats.activeDeals}
          trend={stats.trends.deals}
          subtitle={`Pipeline ${formatINR(kpis.pipelineValue)}`}
          icon={Handshake}
          variant="indigo"
          delay={1}
        />
        <StatCard
          title="Properties"
          value={stats.totalProperties}
          trend={stats.trends.properties}
          subtitle={`${kpis.totalProjects} live projects`}
          icon={Building2}
          variant="emerald"
          delay={2}
        />
        <StatCard
          title="Closed Deals"
          value={stats.closedDeals}
          trend={stats.trends.closed}
          subtitle={`Avg ${formatINR(kpis.avgDealSize)}`}
          icon={CheckCircle}
          variant="amber"
          delay={3}
        />
        <StatCard
          title="Total Revenue"
          value={stats.totalRevenue}
          trend={stats.trends.revenue}
          subtitle={`${kpis.totalBookings} total bookings`}
          icon={IndianRupee}
          variant="rose"
          isCurrency
          delay={4}
        />
      </section>

      {/* Analytics Row 1: Revenue Velocity + Lead Sources */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SalesChart data={data.salesChart} />
        <LeadSourcesChart data={data.leadSources} total={data.sourceTotal} />
      </section>

      {/* Analytics Row 2: 6-Month Financial Performance + City Demand vs Inventory */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <MonthlyFinancialChart data={data.monthlyFinancials ?? []} />
        <CityDemandChart data={data.cityDemand ?? []} />
      </section>

      {/* Analytics Row 3: Pipeline + Lead Heat/Property Mix + Upcoming Activities */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <DealPipeline data={data.pipeline} />
        <LeadHealthAndMixCard
          temperatures={data.leadTemperatures ?? []}
          propertyMix={data.propertyMix ?? []}
        />
        <UpcomingActivities data={data.upcomingActivities} />
      </section>

      {/* Analytics Row 4: Advisor Leaderboard + Recent Leads + Recent Properties */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <AgentLeaderboardCard data={data.agentLeaderboard ?? []} />
        <RecentLeads data={data.recentLeads} />
        <RecentProperties data={data.recentProperties} />
      </section>
    </div>
  );
}
