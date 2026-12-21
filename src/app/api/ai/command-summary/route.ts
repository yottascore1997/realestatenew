import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      todaysLeads,
      aiQualifiedToday,
      totalHotQualified,
      visitsBookedToday,
      aiCallsToday,
      missedVisitsCount,
      missedVisitsRaw,
    ] = await Promise.all([
      prisma.lead.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
      prisma.lead.count({
        where: {
          createdAt: { gte: today, lt: tomorrow },
          OR: [{ temperature: "HOT" }, { aiScore: { gte: 70 } }],
        },
      }),
      prisma.lead.count({
        where: {
          status: { notIn: ["BOOKED", "LOST"] },
          OR: [{ temperature: "HOT" }, { aiScore: { gte: 70 } }],
        },
      }),
      prisma.siteVisit.count({
        where: { createdAt: { gte: today, lt: tomorrow }, status: "SCHEDULED" },
      }),
      prisma.aiCallLog.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
      prisma.siteVisit.count({
        where: {
          OR: [
            { status: "NO_SHOW" },
            { status: "SCHEDULED", visitDate: { lt: today } },
          ],
        },
      }),
      prisma.siteVisit.findMany({
        where: {
          OR: [
            { status: "NO_SHOW" },
            { status: "SCHEDULED", visitDate: { lt: today } },
          ],
        },
        include: {
          lead: { select: { id: true, fullName: true, mobile: true, preferredLocation: true } },
          project: { select: { name: true } },
        },
        orderBy: { visitDate: "desc" },
        take: 4,
      }),
    ]);

    const missedVisits = missedVisitsRaw.map((v) => ({
      id: v.id,
      visitDate: v.visitDate.toISOString().slice(0, 10),
      visitTime: v.visitTime || "11:00 AM",
      status: v.status,
      leadId: v.lead.id,
      leadName: v.lead.fullName,
      phone: v.lead.mobile,
      projectName: v.project?.name ?? v.lead.preferredLocation ?? "Site Visit",
    }));

    return NextResponse.json({
      todaysLeads,
      aiQualifiedToday,
      totalHotQualified,
      visitsBookedToday,
      aiCallsToday,
      missedVisitsCount,
      missedVisits,
    });
  } catch (error) {
    console.error("GET /api/ai/command-summary error:", error);
    return NextResponse.json({ error: "Failed to load AI command summary" }, { status: 500 });
  }
}
