import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAiConfig } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cfg = await getAiConfig();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      totalLeads,
      websiteLeads,
      metaLeadsCount,
      hotQualifiedLeads,
      totalVisitsBooked,
      todaysLeads,
      visitsBookedToday,
      missedVisitsCount,
      missedVisitsRaw,
      totalAiCalls,
      bookedFromCalls,
      recallCalls,
      callDurationAgg,
      recentCalls,
      campaigns,
      socialPosts,
      recentLeads7d,
      recentCalls7d,
      recentVisits7d,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { source: "WEBSITE" } }),
      prisma.lead.count({ where: { source: { in: ["FACEBOOK_ADS", "INSTAGRAM_ADS"] } } }),
      prisma.lead.count({ where: { OR: [{ temperature: "HOT" }, { aiScore: { gte: 70 } }] } }),
      prisma.siteVisit.count({ where: { status: "SCHEDULED" } }),
      prisma.lead.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
      prisma.siteVisit.count({ where: { createdAt: { gte: today, lt: tomorrow }, status: "SCHEDULED" } }),
      prisma.siteVisit.count({
        where: { OR: [{ status: "NO_SHOW" }, { status: "SCHEDULED", visitDate: { lt: today } }] },
      }),
      prisma.siteVisit.findMany({
        where: { OR: [{ status: "NO_SHOW" }, { status: "SCHEDULED", visitDate: { lt: today } }] },
        include: {
          lead: { select: { id: true, fullName: true, mobile: true, preferredLocation: true } },
          project: { select: { name: true } },
        },
        orderBy: { visitDate: "desc" },
        take: 4,
      }),
      prisma.aiCallLog.count(),
      prisma.aiCallLog.count({ where: { visitBooked: true } }),
      prisma.aiCallLog.count({ where: { triggerType: "MISSED_VISIT_RECALL" } }),
      prisma.aiCallLog.aggregate({ _avg: { durationSec: true } }),
      prisma.aiCallLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.metaAdCampaign.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.socialMediaPost.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
      prisma.lead.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { source: true, createdAt: true },
      }),
      prisma.aiCallLog.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
      prisma.siteVisit.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
    ]);

    // 7-day trend buckets
    const dailyTrend: { day: string; calls: number; leads: number; visits: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const label = d.toLocaleDateString("en-IN", { weekday: "short" });

      const calls = recentCalls7d.filter((c) => c.createdAt >= d && c.createdAt < next).length;
      const leads = recentLeads7d.filter((l) => l.createdAt >= d && l.createdAt < next).length;
      const visits = recentVisits7d.filter((v) => v.createdAt >= d && v.createdAt < next).length;

      dailyTrend.push({ day: label, calls, leads, visits });
    }

    const serializedCampaigns = campaigns.map((c) => ({
      ...c,
      dailyBudget: Number(c.dailyBudget),
      spend: Number(c.spend),
      cpl: Number(c.cpl),
    }));

    const activeCampaigns = serializedCampaigns.filter((c) => c.status === "ACTIVE");
    const totalMetaSpend = serializedCampaigns.reduce((s, c) => s + c.spend, 0);
    const totalMetaFormLeads = serializedCampaigns.reduce((s, c) => s + c.leadsCount, 0);
    const avgCpl =
      totalMetaFormLeads > 0 ? Math.round(totalMetaSpend / totalMetaFormLeads) : 0;
    const bestAd =
      serializedCampaigns
        .filter((c) => c.leadsCount > 0)
        .sort((a, b) => a.cpl - b.cpl)[0] ?? serializedCampaigns[0] ?? null;

    const publishedPosts = socialPosts.filter((p) => p.status === "PUBLISHED").length;
    const scheduledPosts = socialPosts.filter((p) => p.status === "SCHEDULED").length;

    const funnelBase = Math.max(totalLeads, 1);
    const funnel = [
      {
        stage: "Inbound Buyer Inquiries",
        count: totalLeads,
        percent: 100,
        color: "#5b45ff",
      },
      {
        stage: "AI Engaged (Chat / 30s Call)",
        count: Math.min(totalLeads, websiteLeads + totalAiCalls),
        percent: Math.min(100, Math.round(((websiteLeads + totalAiCalls) / funnelBase) * 100)),
        color: "#0ea5e9",
      },
      {
        stage: "AI Qualified (Hot Intent)",
        count: hotQualifiedLeads,
        percent: Math.min(100, Math.round((hotQualifiedLeads / funnelBase) * 100)),
        color: "#10b981",
      },
      {
        stage: "Site Visits Booked",
        count: totalVisitsBooked,
        percent: Math.min(100, Math.round((totalVisitsBooked / funnelBase) * 100)),
        color: "#f59e0b",
      },
    ];

    // Live Unified Feed
    const liveFeed = [
      ...recentCalls.map((c) => ({
        id: `call-${c.id}`,
        agent: "AI Calling",
        title: `${c.leadName} (${c.phone})`,
        detail: c.summary || "30s qualification call executed",
        badge: c.visitBooked ? "Visit Booked" : c.status,
        time: c.createdAt.toISOString(),
        tone: "sky" as const,
      })),
      ...serializedCampaigns.slice(0, 3).map((m) => ({
        id: `meta-${m.id}`,
        agent: "Meta Ads",
        title: m.name,
        detail: `${m.leadsCount} leads · ₹${m.spend} spend (${m.city})`,
        badge: m.status,
        time: m.updatedAt.toISOString(),
        tone: "amber" as const,
      })),
      ...socialPosts.slice(0, 3).map((s) => ({
        id: `soc-${s.id}`,
        agent: "Social Reel",
        title: s.title,
        detail: s.hook || `${s.platform.replace(/_/g, " ")} reel ready`,
        badge: s.status,
        time: s.createdAt.toISOString(),
        tone: "rose" as const,
      })),
    ]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 7);

    return NextResponse.json({
      configStatus: {
        llmBrain: cfg.openaiApiKey ? "OpenAI Live" : cfg.geminiApiKey ? "Gemini Live" : "Smart Fallback",
        voiceStack: cfg.voiceApiKey ? `${cfg.voiceProvider} Live` : "Simulator + Hinglish",
        metaConnected: Boolean(cfg.metaAccessToken && cfg.metaAdAccountId),
        instagramConnected: Boolean(cfg.instagramAccountId && cfg.metaAccessToken),
        chatbotEnabled: cfg.chatbotEnabled,
        autoCallNewLead: cfg.autoCallNewLead,
      },
      kpis: {
        totalAutomations: totalAiCalls + websiteLeads + metaLeadsCount + socialPosts.length,
        websiteLeads,
        totalAiCalls,
        bookedFromCalls,
        recallCalls,
        avgCallSec: Math.round(callDurationAgg._avg.durationSec ?? 0),
        activeCampaigns: activeCampaigns.length,
        totalCampaigns: serializedCampaigns.length,
        metaLeads: Math.max(metaLeadsCount, totalMetaFormLeads),
        avgCpl,
        totalMetaSpend,
        totalSocialPosts: socialPosts.length,
        publishedPosts,
        scheduledPosts,
        todaysLeads,
        visitsBookedToday,
        missedVisitsCount,
      },
      bestAd,
      dailyTrend,
      funnel,
      liveFeed,
      missedVisits: missedVisitsRaw.map((v) => ({
        id: v.id,
        visitDate: v.visitDate.toISOString().slice(0, 10),
        visitTime: v.visitTime || "11:00 AM",
        leadId: v.lead.id,
        leadName: v.lead.fullName,
        phone: v.lead.mobile,
        projectName: v.project?.name ?? v.lead.preferredLocation ?? "Site Visit",
      })),
    });
  } catch (error) {
    console.error("GET /api/ai/overview error:", error);
    return NextResponse.json({ error: "Failed to load AI overview" }, { status: 500 });
  }
}
