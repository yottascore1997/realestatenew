import { prisma } from "@/lib/prisma";
import { getAiConfig } from "@/lib/ai/config";

export interface LeadDraftPayload {
  fullName: string;
  mobile: string;
  trackingProject?: string;
  preferredLocation?: string;
  budget?: string;
  bhk?: string;
  temperature?: "HOT" | "WARM" | "COLD";
  notes?: string;
}

export interface VoiceCardItem {
  title: string;
  subtitle?: string;
  badge?: string;
  href?: string;
  tel?: string;
  whatsappUrl?: string;
}

export interface VoiceMetricPill {
  label: string;
  value: string;
}

export interface VoiceAgentResult {
  intent: string;
  usedAi: boolean;
  aiConfigured: boolean;
  executed?: boolean;
  replyText: string;
  speakText: string;
  metrics?: VoiceMetricPill[];
  cards?: VoiceCardItem[];
  pendingCreateLead?: LeadDraftPayload;
  navigateTo?: string;
  contextLead?: { id: string; fullName: string } | null;
  refreshLeads?: boolean;
}

export const CRM_ROUTES: { path: string; label: string; keywords: string[] }[] = [
  { path: "/crm", label: "Dashboard", keywords: ["dashboard", "home", "command center", "analytics"] },
  { path: "/crm/ai-agents", label: "AI Agents Suite", keywords: ["ai agent", "ai agents", "calling agent", "meta ads", "chatbot"] },
  { path: "/crm/leads", label: "Lead Management", keywords: ["lead", "leads", "pipeline", "kanban"] },
  { path: "/crm/whatsapp", label: "WhatsApp", keywords: ["whatsapp", "wa", "messages", "chat"] },
  { path: "/crm/finance", label: "Revenue & Finance", keywords: ["finance", "revenue", "payments", "expenses", "bookings", "commissions", "accounts"] },
  { path: "/crm/properties", label: "Properties", keywords: ["property", "properties", "flats", "plots", "inventory"] },
  { path: "/crm/projects", label: "Projects", keywords: ["project", "projects", "society"] },
  { path: "/crm/launches", label: "New Launches", keywords: ["launch", "launches", "new launch"] },
  { path: "/crm/employees", label: "Employees", keywords: ["employee", "employees", "staff", "hr", "salary"] },
  { path: "/crm/builders", label: "Builders", keywords: ["builder", "builders", "developer"] },
  { path: "/crm/contacts", label: "Contacts", keywords: ["contact", "contacts"] },
  { path: "/crm/testimonials", label: "Testimonials", keywords: ["testimonial", "testimonials", "reviews"] },
  { path: "/crm/appointments", label: "Appointments", keywords: ["appointment", "appointments", "meetings"] },
  { path: "/crm/calendar", label: "Calendar", keywords: ["calendar", "schedule"] },
  { path: "/crm/team", label: "Team", keywords: ["team", "users"] },
  { path: "/crm/settings", label: "Settings", keywords: ["setting", "settings", "config"] },
];

export function formatInr(amount: number): string {
  if (!amount || Number.isNaN(amount)) return "₹0";
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)} K`;
  return `₹${Math.round(amount)}`;
}

export function cleanSpoken(text: string): string {
  return text.replace(/[*_`#]/g, "").trim();
}

export function buildWhatsappLink(mobile: string, name: string) {
  const digits = mobile.replace(/\D/g, "").slice(-10);
  const target = digits.length === 10 ? `91${digits}` : digits;
  const msg = encodeURIComponent(`Hi ${name}, reaching out from Triyards Realty regarding your property enquiry.`);
  return `https://wa.me/${target}?text=${msg}`;
}

function dayBounds(offsetDays = 0) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + offsetDays);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function parseDateAndTime(text: string): { date: Date; time: string } {
  const lower = text.toLowerCase();
  const base = new Date();
  base.setHours(12, 0, 0, 0);

  if (/\b(parso|day\s+after\s+tomorrow)\b/.test(lower)) {
    base.setDate(base.getDate() + 2);
  } else if (/\b(kal|tomorrow)\b/.test(lower)) {
    base.setDate(base.getDate() + 1);
  } else {
    const inDays = lower.match(/\bin\s+(\d+)\s+day/);
    if (inDays?.[1]) base.setDate(base.getDate() + parseInt(inDays[1], 10));
  }

  let time = "11:00";
  const timeMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje)?\b/);
  if (timeMatch) {
    let hr = parseInt(timeMatch[1], 10);
    const min = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const suffix = timeMatch[3] || "";
    if (suffix === "pm" && hr < 12) hr += 12;
    else if (suffix === "am" && hr === 12) hr = 0;
    else if (suffix === "baje" && hr >= 1 && hr <= 7) hr += 12; // e.g. 5 baje -> 17:00
    else if (!suffix && /\b(sham|evening)\b/.test(lower) && hr < 12) hr += 12;
    if (hr >= 0 && hr <= 23 && min >= 0 && min <= 59) {
      time = `${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    }
  }
  return { date: base, time };
}

async function resolveLead(nameOrId?: string, fallbackLeadId?: string) {
  if (nameOrId) {
    const byId = await prisma.lead.findUnique({ where: { id: nameOrId } }).catch(() => null);
    if (byId) return byId;
    const matches = await prisma.lead.findMany({
      where: {
        OR: [
          { fullName: { contains: nameOrId.trim() } },
          { mobile: { contains: nameOrId.trim() } },
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 1,
    });
    if (matches[0]) return matches[0];
  }
  if (fallbackLeadId) {
    return prisma.lead.findUnique({ where: { id: fallbackLeadId } }).catch(() => null);
  }
  return null;
}

export async function createLeadFromDraft(draft: LeadDraftPayload, userId?: string) {
  const fullName = draft.fullName.trim();
  const mobile = draft.mobile.replace(/[^\d+]/g, "").trim();

  if (!fullName || !mobile) {
    return {
      ok: false as const,
      error: "Lead add karne ke liye Buyer Name aur Mobile Number dono zaroori hain.",
    };
  }

  const created = await prisma.lead.create({
    data: {
      fullName,
      mobile,
      trackingProject: draft.trackingProject?.trim() || null,
      preferredLocation: draft.preferredLocation?.trim() || null,
      city: draft.preferredLocation?.trim() || null,
      budget: draft.budget?.trim() || null,
      bhk: draft.bhk?.trim() || null,
      temperature: draft.temperature || "WARM",
      source: "OTHER",
      priority: draft.temperature === "HOT" ? "HIGH" : "MEDIUM",
      status: "NEW",
      notes: draft.notes?.trim() || "Added via Hey CRM Voice Assistant",
      lastStatusRemark: draft.notes?.trim() || "Added via Hey CRM Voice",
      agentId: userId || null,
      activities: {
        create: {
          type: "LEAD_CREATED",
          title: "Lead Created via Hey CRM Voice",
          description: `Buyer: ${fullName} (${mobile})${draft.trackingProject ? ` · Interest: ${draft.trackingProject}` : ""}`,
          userId: userId || null,
        },
      },
    },
  });

  return { ok: true as const, lead: created };
}

// =========================================================================
// Tool Execution Runtime (Shared between AI Function-Caller & Local Engine)
// =========================================================================

export interface ToolContext {
  userId?: string;
  contextLeadId?: string;
  collectedCards: VoiceCardItem[];
  collectedMetrics: VoiceMetricPill[];
  pendingCreateLead?: LeadDraftPayload;
  navigateTo?: string;
  contextLead?: { id: string; fullName: string } | null;
  refreshLeads?: boolean;
}

export async function executeCrmTool(
  toolName: string,
  args: Record<string, unknown>,
  ctx: ToolContext
): Promise<unknown> {
  const { start: today, end: tomorrow } = dayBounds(0);

  switch (toolName) {
    case "navigate_crm": {
      const target = String(args.path || "/crm");
      const route = CRM_ROUTES.find((r) => r.path === target) ?? CRM_ROUTES[0];
      ctx.navigateTo = route.path;
      ctx.collectedCards.push({
        title: `Opened ${route.label}`,
        subtitle: route.path,
        badge: "NAVIGATED",
        href: route.path,
      });
      return { navigatedTo: route.path, label: route.label };
    }

    case "prepare_create_lead": {
      const draft: LeadDraftPayload = {
        fullName: String(args.fullName || "").trim(),
        mobile: String(args.mobile || "").trim(),
        trackingProject: args.trackingProject ? String(args.trackingProject) : "",
        preferredLocation: args.preferredLocation ? String(args.preferredLocation) : "",
        budget: args.budget ? String(args.budget) : "",
        bhk: args.bhk ? String(args.bhk) : "",
        temperature: (["HOT", "WARM", "COLD"].includes(String(args.temperature))
          ? String(args.temperature)
          : "WARM") as "HOT" | "WARM" | "COLD",
        notes: args.notes ? String(args.notes) : "",
      };
      ctx.pendingCreateLead = draft;
      return { status: "awaiting_user_confirmation", draft };
    }

    case "search_leads": {
      const query = args.query ? String(args.query).trim() : undefined;
      const status = args.status ? String(args.status) : undefined;
      const temperature = args.temperature ? String(args.temperature) : undefined;
      const city = args.city ? String(args.city).trim() : undefined;
      const limit = Math.min(Number(args.limit || 6), 10);

      const leads = await prisma.lead.findMany({
        where: {
          ...(status && { status: status as never }),
          ...(temperature && { temperature: temperature as never }),
          ...(city && {
            OR: [{ city: { contains: city } }, { preferredLocation: { contains: city } }],
          }),
          ...(query && {
            OR: [
              { fullName: { contains: query } },
              { mobile: { contains: query } },
              { trackingProject: { contains: query } },
              { preferredLocation: { contains: query } },
              { notes: { contains: query } },
            ],
          }),
        },
        include: { agent: { select: { name: true } } },
        orderBy: { updatedAt: "desc" },
        take: limit,
      });

      if (leads.length === 1) {
        ctx.contextLead = { id: leads[0].id, fullName: leads[0].fullName };
      }

      for (const l of leads) {
        ctx.collectedCards.push({
          title: l.fullName,
          subtitle: `${l.mobile}${l.trackingProject ? ` · ${l.trackingProject}` : ""}${l.budget ? ` · ${l.budget}` : ""}`,
          badge: `${l.temperature} · ${l.status}`,
          href: `/crm/leads/${l.id}`,
          tel: `tel:${l.mobile}`,
          whatsappUrl: buildWhatsappLink(l.mobile, l.fullName),
        });
      }
      return {
        count: leads.length,
        leads: leads.map((l) => ({
          id: l.id,
          fullName: l.fullName,
          mobile: l.mobile,
          status: l.status,
          temperature: l.temperature,
          budget: l.budget,
          project: l.trackingProject,
          location: l.preferredLocation || l.city,
          agent: l.agent?.name,
          nextFollowUp: l.nextFollowUpDate?.toISOString().slice(0, 10),
        })),
      };
    }

    case "update_lead": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      if (!lead) return { error: "Matching lead nahi mila. Buyer ka naam ya phone batayein." };

      const data: Record<string, unknown> = {};
      if (args.status) data.status = String(args.status);
      if (args.temperature) data.temperature = String(args.temperature);
      if (args.budget) data.budget = String(args.budget);
      if (args.preferredLocation) data.preferredLocation = String(args.preferredLocation);
      if (args.trackingProject) data.trackingProject = String(args.trackingProject);
      if (args.notes) {
        data.notes = String(args.notes);
        data.lastStatusRemark = String(args.notes);
      }

      const updated = await prisma.lead.update({ where: { id: lead.id }, data });
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: args.status ? "STATUS_CHANGE" : "NOTE",
          title: "Updated via Hey CRM Voice",
          description: Object.entries(data)
            .map(([k, v]) => `${k}: ${String(v)}`)
            .join(", "),
          userId: ctx.userId || null,
        },
      });

      ctx.contextLead = { id: updated.id, fullName: updated.fullName };
      ctx.refreshLeads = true;
      ctx.collectedCards.push({
        title: `${updated.fullName} Updated`,
        subtitle: `${updated.status} · ${updated.temperature}${updated.budget ? ` · ${updated.budget}` : ""}`,
        badge: "UPDATED",
        href: `/crm/leads/${updated.id}`,
        tel: `tel:${updated.mobile}`,
        whatsappUrl: buildWhatsappLink(updated.mobile, updated.fullName),
      });
      return { ok: true, lead: { id: updated.id, fullName: updated.fullName, status: updated.status, temperature: updated.temperature } };
    }

    case "schedule_followup": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      if (!lead) return { error: "Follow-up ke liye lead nahi mila. Kis buyer ka follow-up set karun?" };

      const offset = Number(args.dateOffsetDays ?? 1);
      const { start } = dayBounds(offset);
      const scheduledDate = args.isoDate ? new Date(String(args.isoDate)) : start;
      const scheduledTime = args.time ? String(args.time) : "11:00";
      const noteText = args.notes ? String(args.notes) : "Scheduled via Hey CRM Voice";

      await prisma.$transaction([
        prisma.lead.update({
          where: { id: lead.id },
          data: {
            nextFollowUpDate: scheduledDate,
            nextFollowUpTime: scheduledTime,
            status: lead.status === "NEW" ? "FOLLOW_UP" : lead.status,
          },
        }),
        prisma.followUp.create({
          data: {
            leadId: lead.id,
            scheduledDate,
            scheduledTime,
            type: "CALL",
            notes: noteText,
            agentId: ctx.userId || lead.agentId || null,
          },
        }),
        prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            type: "FOLLOW_UP",
            title: "Follow-up Scheduled via Voice",
            description: `${scheduledDate.toISOString().slice(0, 10)} at ${scheduledTime}`,
            userId: ctx.userId || null,
          },
        }),
      ]);

      ctx.contextLead = { id: lead.id, fullName: lead.fullName };
      ctx.refreshLeads = true;
      ctx.collectedCards.push({
        title: `${lead.fullName} — Follow-up`,
        subtitle: `${scheduledDate.toISOString().slice(0, 10)} at ${scheduledTime}`,
        badge: "SCHEDULED",
        href: `/crm/leads/${lead.id}`,
      });
      return { ok: true, leadName: lead.fullName, date: scheduledDate.toISOString().slice(0, 10), time: scheduledTime };
    }

    case "add_lead_note": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      const note = String(args.note || "").trim();
      if (!lead) return { error: "Note add karne ke liye lead nahi mila." };
      if (!note) return { error: "Note text khali hai." };

      await prisma.$transaction([
        prisma.callNote.create({
          data: {
            leadId: lead.id,
            content: note,
            agentId: ctx.userId || null,
          },
        }),
        prisma.lead.update({
          where: { id: lead.id },
          data: { lastStatusRemark: note, notes: note },
        }),
        prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            type: "NOTE",
            title: "Voice Note Added",
            description: note,
            userId: ctx.userId || null,
          },
        }),
      ]);

      ctx.contextLead = { id: lead.id, fullName: lead.fullName };
      ctx.refreshLeads = true;
      ctx.collectedCards.push({
        title: `${lead.fullName} — Note Saved`,
        subtitle: note,
        badge: "NOTE",
        href: `/crm/leads/${lead.id}`,
      });
      return { ok: true, leadName: lead.fullName, note };
    }

    case "book_site_visit": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      if (!lead) return { error: "Site visit book karne ke liye lead nahi mila." };

      const offset = Number(args.dateOffsetDays ?? 1);
      const { start } = dayBounds(offset);
      const visitDate = args.isoDate ? new Date(String(args.isoDate)) : start;
      const visitTime = args.time ? String(args.time) : "11:00 AM";
      const projName = args.projectName ? String(args.projectName).trim() : undefined;
      const project = projName
        ? await prisma.project.findFirst({ where: { name: { contains: projName } } })
        : null;

      await prisma.$transaction([
        prisma.siteVisit.create({
          data: {
            leadId: lead.id,
            projectId: project?.id || lead.projectId || null,
            visitDate,
            visitTime,
            status: "SCHEDULED",
            executiveId: ctx.userId || lead.agentId || null,
          },
        }),
        prisma.appointment.create({
          data: {
            title: `Site Visit: ${lead.fullName}${project ? ` (${project.name})` : projName ? ` (${projName})` : ""}`,
            type: "PROPERTY_SHOWING",
            location: project?.location || lead.preferredLocation || lead.city || undefined,
            startTime: visitDate,
            leadId: lead.id,
            agentId: ctx.userId || lead.agentId || null,
          },
        }),
        prisma.lead.update({
          where: { id: lead.id },
          data: {
            status: "SITE_VISIT_SCHEDULED",
            ...(project ? { projectId: project.id, trackingProject: project.name } : {}),
          },
        }),
        prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            type: "SITE_VISIT",
            title: "Site Visit Scheduled via Voice",
            description: `${visitDate.toISOString().slice(0, 10)} at ${visitTime}${project ? ` · ${project.name}` : ""}`,
            userId: ctx.userId || null,
          },
        }),
      ]);

      ctx.contextLead = { id: lead.id, fullName: lead.fullName };
      ctx.refreshLeads = true;
      ctx.collectedCards.push({
        title: `${lead.fullName} — Site Visit`,
        subtitle: `${visitDate.toISOString().slice(0, 10)} · ${visitTime}${project ? ` · ${project.name}` : ""}`,
        badge: "VISIT BOOKED",
        href: `/crm/leads/${lead.id}`,
      });
      return { ok: true, leadName: lead.fullName, visitDate: visitDate.toISOString().slice(0, 10), visitTime, project: project?.name || projName };
    }

    case "assign_lead_to_agent": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      const agentQuery = String(args.agentName || "").trim();
      if (!lead) return { error: "Assign karne ke liye lead nahi mila." };
      const agent = agentQuery
        ? await prisma.user.findFirst({ where: { name: { contains: agentQuery }, isActive: true } })
        : null;
      if (!agent) return { error: `"${agentQuery}" naam ka koi active agent/employee nahi mila.` };

      await prisma.lead.update({
        where: { id: lead.id },
        data: { agentId: agent.id, status: lead.status === "NEW" ? "ASSIGNED" : lead.status },
      });
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: "ASSIGNED",
          title: `Assigned to ${agent.name} via Voice`,
          userId: ctx.userId || null,
        },
      });

      ctx.contextLead = { id: lead.id, fullName: lead.fullName };
      ctx.refreshLeads = true;
      ctx.collectedCards.push({
        title: `${lead.fullName} → ${agent.name}`,
        subtitle: "Lead assigned successfully",
        badge: "ASSIGNED",
        href: `/crm/leads/${lead.id}`,
      });
      return { ok: true, leadName: lead.fullName, agentName: agent.name };
    }

    case "trigger_ai_call": {
      const lead = await resolveLead(
        args.leadNameOrId ? String(args.leadNameOrId) : undefined,
        ctx.contextLeadId
      );
      if (!lead) return { error: "AI call ke liye lead nahi mila." };
      const cfg = await getAiConfig();
      const log = await prisma.aiCallLog.create({
        data: {
          leadId: lead.id,
          leadName: lead.fullName,
          phone: lead.mobile,
          provider: cfg.voiceProvider,
          triggerType: "MANUAL",
          status: cfg.voiceProvider === "SIMULATOR" ? "QUEUED" : "RINGING",
          summary: "Triggered via Hey CRM Voice Assistant",
        },
      });
      ctx.contextLead = { id: lead.id, fullName: lead.fullName };
      ctx.collectedCards.push({
        title: `AI Call Queued: ${lead.fullName}`,
        subtitle: `${lead.mobile} · Provider: ${log.provider}`,
        badge: log.status,
        href: `/crm/leads/${lead.id}`,
      });
      return { ok: true, leadName: lead.fullName, status: log.status };
    }

    case "create_task": {
      const title = String(args.title || "").trim();
      if (!title) return { error: "Task title empty hai." };
      const offset = Number(args.dueDateOffsetDays ?? 0);
      const { start } = dayBounds(offset);
      const lead = args.leadNameOrId
        ? await resolveLead(String(args.leadNameOrId), undefined)
        : null;

      const task = await prisma.task.create({
        data: {
          title,
          description: args.description ? String(args.description) : "Created via Hey CRM Voice",
          dueDate: start,
          leadId: lead?.id || null,
          assigneeId: ctx.userId || null,
        },
      });
      ctx.collectedCards.push({
        title: `Task: ${task.title}`,
        subtitle: `Due ${start.toISOString().slice(0, 10)}`,
        badge: "TASK CREATED",
        href: lead ? `/crm/leads/${lead.id}` : "/crm/appointments",
      });
      return { ok: true, id: task.id, title: task.title };
    }

    case "search_properties": {
      const city = args.city ? String(args.city).trim() : undefined;
      const query = args.query ? String(args.query).trim() : undefined;
      const bhkNum = args.bhk ? parseInt(String(args.bhk), 10) : undefined;
      const maxLakhs = args.maxPriceLakhs ? Number(args.maxPriceLakhs) : undefined;

      const props = await prisma.property.findMany({
        where: {
          ...(city && { OR: [{ city: { contains: city } }, { address: { contains: city } }] }),
          ...(bhkNum && !Number.isNaN(bhkNum) && { bedrooms: bhkNum }),
          ...(maxLakhs && !Number.isNaN(maxLakhs) && { price: { lte: maxLakhs * 100000 } }),
          ...(query && {
            OR: [{ title: { contains: query } }, { description: { contains: query } }, { city: { contains: query } }],
          }),
        },
        orderBy: { featured: "desc" },
        take: 6,
      });

      for (const p of props) {
        ctx.collectedCards.push({
          title: p.title,
          subtitle: `${p.city} · ${p.bedrooms} BHK · ${formatInr(Number(p.price))}`,
          badge: p.status.replace("_", " "),
          href: `/crm/properties`,
        });
      }
      return {
        count: props.length,
        properties: props.map((p) => ({
          title: p.title,
          city: p.city,
          address: p.address,
          bedrooms: p.bedrooms,
          price: formatInr(Number(p.price)),
          type: p.type,
          status: p.status,
        })),
      };
    }

    case "search_projects": {
      const city = args.city ? String(args.city).trim() : undefined;
      const query = args.query ? String(args.query).trim() : undefined;

      const [projects, launches] = await Promise.all([
        prisma.project.findMany({
          where: {
            ...(city && { OR: [{ city: { contains: city } }, { location: { contains: city } }] }),
            ...(query && { OR: [{ name: { contains: query } }, { city: { contains: query } }, { location: { contains: query } }] }),
          },
          include: { builder: { select: { name: true } } },
          take: 5,
        }),
        prisma.launch.findMany({
          where: {
            ...(city && { OR: [{ city: { contains: city } }, { location: { contains: city } }] }),
            ...(query && { OR: [{ name: { contains: query } }, { city: { contains: query } }] }),
          },
          take: 3,
        }),
      ]);

      for (const p of projects) {
        ctx.collectedCards.push({
          title: p.name,
          subtitle: `${p.location}, ${p.city}${p.priceFrom ? ` · From ${formatInr(Number(p.priceFrom))}` : ""}`,
          badge: p.status.replace(/_/g, " "),
          href: "/crm/projects",
        });
      }
      for (const l of launches) {
        ctx.collectedCards.push({
          title: `${l.name} (New Launch)`,
          subtitle: `${l.location}, ${l.city}${l.bhk ? ` · ${l.bhk}` : ""}`,
          badge: l.status,
          href: "/crm/launches",
        });
      }
      return {
        projects: projects.map((p) => ({
          name: p.name,
          city: p.city,
          location: p.location,
          status: p.status,
          builder: p.builder?.name || p.developer,
          priceFrom: p.priceFrom ? formatInr(Number(p.priceFrom)) : null,
        })),
        launches: launches.map((l) => ({ name: l.name, city: l.city, bhk: l.bhk, status: l.status })),
      };
    }

    case "get_today_schedule": {
      const [todaysLeads, visits, appointments, followUpsDue, overdueFollowUps, hotLeads] = await Promise.all([
        prisma.lead.findMany({
          where: { createdAt: { gte: today, lt: tomorrow } },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, fullName: true, mobile: true, trackingProject: true, temperature: true },
        }),
        prisma.siteVisit.findMany({
          where: { visitDate: { gte: today, lt: tomorrow }, status: "SCHEDULED" },
          include: { lead: { select: { id: true, fullName: true } }, project: { select: { name: true } } },
          take: 6,
        }),
        prisma.appointment.findMany({
          where: { startTime: { gte: today, lt: tomorrow } },
          take: 6,
        }),
        prisma.lead.count({
          where: {
            nextFollowUpDate: { gte: today, lt: tomorrow },
            status: { notIn: ["BOOKED", "LOST", "NOT_INTERESTED"] },
          },
        }),
        prisma.lead.count({
          where: {
            nextFollowUpDate: { lt: today },
            status: { notIn: ["BOOKED", "LOST", "NOT_INTERESTED"] },
          },
        }),
        prisma.lead.count({
          where: { temperature: "HOT", status: { notIn: ["BOOKED", "LOST", "NOT_INTERESTED"] } },
        }),
      ]);

      ctx.collectedMetrics.push(
        { label: "Aaj ke Leads", value: String(todaysLeads.length) },
        { label: "Visits / Meets", value: String(visits.length + appointments.length) },
        { label: "Follow-ups", value: `${followUpsDue} (+${overdueFollowUps} late)` },
        { label: "Hot Leads", value: String(hotLeads) }
      );

      for (const v of visits) {
        ctx.collectedCards.push({
          title: `${v.lead.fullName} — Site Visit`,
          subtitle: `${v.visitTime || "Today"} · ${v.project?.name || "Project"}`,
          badge: "VISIT",
          href: `/crm/leads/${v.lead.id}`,
        });
      }
      for (const a of appointments) {
        ctx.collectedCards.push({
          title: a.title,
          subtitle: `${a.startTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`,
          badge: "MEETING",
          href: a.leadId ? `/crm/leads/${a.leadId}` : "/crm/appointments",
        });
      }
      return {
        todaysLeadsCount: todaysLeads.length,
        todaysLeads,
        siteVisitsToday: visits.map((v) => ({ lead: v.lead.fullName, time: v.visitTime, project: v.project?.name })),
        appointmentsToday: appointments.map((a) => ({ title: a.title, time: a.startTime.toISOString() })),
        followUpsDue,
        overdueFollowUps,
        hotLeads,
      };
    }

    case "get_finance_summary": {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const [paymentsAll, paymentsMonth, bookingsAgg, expensesAll, expensesMonth, commissionsPending, commissionsPaid] =
        await Promise.all([
          prisma.payment.aggregate({ _sum: { amount: true } }),
          prisma.payment.aggregate({ where: { paymentDate: { gte: monthStart } }, _sum: { amount: true } }),
          prisma.booking.aggregate({ _sum: { totalAmount: true, remainingBalance: true }, _count: { id: true } }),
          prisma.expense.aggregate({ _sum: { totalAmount: true } }),
          prisma.expense.aggregate({ where: { expenseDate: { gte: monthStart } }, _sum: { totalAmount: true } }),
          prisma.commission.aggregate({ where: { status: "PENDING" }, _sum: { commissionAmount: true } }),
          prisma.commission.aggregate({ where: { status: "PAID" }, _sum: { commissionAmount: true } }),
        ]);

      const collected = Number(paymentsAll._sum.amount ?? 0);
      const collectedMonth = Number(paymentsMonth._sum.amount ?? 0);
      const bookingVal = Number(bookingsAgg._sum.totalAmount ?? 0);
      const pendingBal = Number(bookingsAgg._sum.remainingBalance ?? 0);
      const expensesTotal = Number(expensesAll._sum.totalAmount ?? 0);
      const expensesThisMo = Number(expensesMonth._sum.totalAmount ?? 0);
      const commPending = Number(commissionsPending._sum.commissionAmount ?? 0);

      ctx.collectedMetrics.push(
        { label: "Total Collection", value: formatInr(collected) },
        { label: "This Month", value: formatInr(collectedMonth) },
        { label: "Expenses (Mo)", value: formatInr(expensesThisMo) },
        { label: "Pending Comm.", value: formatInr(commPending) }
      );
      ctx.collectedCards.push({
        title: "Revenue & Finance Dashboard",
        subtitle: `${bookingsAgg._count.id} bookings · Remaining balance: ${formatInr(pendingBal)}`,
        badge: "FINANCE",
        href: "/crm/finance",
      });

      return {
        collectedTotal: formatInr(collected),
        collectedThisMonth: formatInr(collectedMonth),
        bookingsCount: bookingsAgg._count.id,
        bookingsTotalValue: formatInr(bookingVal),
        remainingCustomerBalance: formatInr(pendingBal),
        expensesTotal: formatInr(expensesTotal),
        expensesThisMonth: formatInr(expensesThisMo),
        commissionsPending: formatInr(commPending),
        commissionsPaid: formatInr(Number(commissionsPaid._sum.commissionAmount ?? 0)),
      };
    }

    case "get_team_performance": {
      const agents = await prisma.user.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          role: true,
          _count: { select: { leads: true, bookings: true } },
        },
        take: 10,
      });

      const sorted = [...agents].sort((a, b) => b._count.bookings - a._count.bookings || b._count.leads - a._count.leads);
      for (const u of sorted.slice(0, 5)) {
        ctx.collectedCards.push({
          title: u.name,
          subtitle: `${u._count.leads} leads · ${u._count.bookings} bookings`,
          badge: u.role,
          href: "/crm/team",
        });
      }
      return {
        team: sorted.map((u) => ({
          name: u.name,
          role: u.role,
          leads: u._count.leads,
          bookings: u._count.bookings,
        })),
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

// =========================================================================
// Smart AI Multi-Tool Agent Loop (Gemini 2.0 Flash / GPT-4o-mini)
// =========================================================================

const GEMINI_TOOLS_SPEC = [
  { name: "navigate_crm", description: "Navigate to any CRM page", parameters: { type: "OBJECT", properties: { path: { type: "STRING" } }, required: ["path"] } },
  { name: "prepare_create_lead", description: "Draft a new buyer lead for confirmation", parameters: { type: "OBJECT", properties: { fullName: { type: "STRING" }, mobile: { type: "STRING" }, trackingProject: { type: "STRING" }, preferredLocation: { type: "STRING" }, budget: { type: "STRING" }, bhk: { type: "STRING" }, temperature: { type: "STRING" }, notes: { type: "STRING" } }, required: ["fullName"] } },
  { name: "search_leads", description: "Search leads by name, phone, status, temperature, city", parameters: { type: "OBJECT", properties: { query: { type: "STRING" }, status: { type: "STRING" }, temperature: { type: "STRING" }, city: { type: "STRING" }, limit: { type: "NUMBER" } } } },
  { name: "update_lead", description: "Update a lead's stage/status, temperature (HOT/WARM/COLD), budget, project, or notes", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" }, status: { type: "STRING" }, temperature: { type: "STRING" }, budget: { type: "STRING" }, trackingProject: { type: "STRING" }, preferredLocation: { type: "STRING" }, notes: { type: "STRING" } } } },
  { name: "schedule_followup", description: "Schedule a call follow-up for a lead", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" }, dateOffsetDays: { type: "NUMBER" }, time: { type: "STRING" }, notes: { type: "STRING" } } } },
  { name: "add_lead_note", description: "Add a call note or remark to a lead", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" }, note: { type: "STRING" } }, required: ["note"] } },
  { name: "book_site_visit", description: "Book a site visit / meeting for a lead at a project", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" }, projectName: { type: "STRING" }, dateOffsetDays: { type: "NUMBER" }, time: { type: "STRING" } } } },
  { name: "assign_lead_to_agent", description: "Assign a lead to an agent/employee", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" }, agentName: { type: "STRING" } }, required: ["agentName"] } },
  { name: "trigger_ai_call", description: "Trigger an automated AI qualification call to a lead", parameters: { type: "OBJECT", properties: { leadNameOrId: { type: "STRING" } } } },
  { name: "create_task", description: "Create a general CRM reminder task", parameters: { type: "OBJECT", properties: { title: { type: "STRING" }, dueDateOffsetDays: { type: "NUMBER" }, leadNameOrId: { type: "STRING" } }, required: ["title"] } },
  { name: "search_properties", description: "Search property inventory by city, BHK, maxPriceLakhs, query", parameters: { type: "OBJECT", properties: { query: { type: "STRING" }, city: { type: "STRING" }, bhk: { type: "NUMBER" }, maxPriceLakhs: { type: "NUMBER" } } } },
  { name: "search_projects", description: "Search projects & new launches by city or name", parameters: { type: "OBJECT", properties: { query: { type: "STRING" }, city: { type: "STRING" } } } },
  { name: "get_today_schedule", description: "Get today's leads, site visits, meetings, follow-ups due, hot leads", parameters: { type: "OBJECT", properties: {} } },
  { name: "get_finance_summary", description: "Get revenue, collections, bookings, expenses, and commissions", parameters: { type: "OBJECT", properties: {} } },
  { name: "get_team_performance", description: "Get agent/team leaderboard with leads & bookings count", parameters: { type: "OBJECT", properties: {} } },
];

export async function runSmartAiVoiceAgent(
  userText: string,
  history: { role: "user" | "assistant"; text: string }[],
  ctx: ToolContext
): Promise<VoiceAgentResult | null> {
  const cfg = await getAiConfig();
  const hasGemini = Boolean(cfg.geminiApiKey);
  const hasOpenAi = Boolean(cfg.openaiApiKey);
  if (!hasGemini && !hasOpenAi) return null;

  const systemInstruction = `You are "Hey CRM", a smart Siri-like voice assistant inside Triyards Realty CRM.
Respond in friendly, crisp Hinglish (matching the user's Hindi/English tone) — max 2-3 clear sentences.
Use the provided tools to read live data OR perform real CRM actions (add lead, update stage, schedule follow-up, add note, book site visit, assign agent, trigger AI call, search properties/projects, check finance/expenses/commissions, check team performance, navigate pages).
Lead statuses: NEW, ASSIGNED, CONTACTED, INTERESTED, NOT_INTERESTED, FOLLOW_UP, VC_SCHEDULED, SITE_VISIT_SCHEDULED, SITE_VISIT_DONE, NEGOTIATION, BOOKED, LOST.
Valid CRM paths for navigate_crm: ${CRM_ROUTES.map((r) => r.path).join(", ")}.
Current active lead in conversation context: ${ctx.contextLead?.fullName ? `${ctx.contextLead.fullName} (id: ${ctx.contextLead.id})` : "none"}.`;

  // Prefer Gemini 2.0 Flash with native functionDeclarations when available
  if (hasGemini && cfg.geminiApiKey && (cfg.llmProvider === "AUTO" || cfg.llmProvider === "GEMINI")) {
    try {
      const contents: { role: string; parts: Record<string, unknown>[] }[] = [
        ...history.slice(-6).map((h) => ({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        })),
        { role: "user", parts: [{ text: userText }] },
      ];

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(cfg.geminiApiKey)}`;

      for (let step = 0; step < 3; step++) {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            tools: [{ functionDeclarations: GEMINI_TOOLS_SPEC }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
          }),
        });
        if (!res.ok) break;
        const data = (await res.json()) as {
          candidates?: {
            content?: {
              parts?: { text?: string; functionCall?: { name: string; args?: Record<string, unknown> } }[];
            };
          }[];
        };
        const parts = data.candidates?.[0]?.content?.parts ?? [];
        const fnCalls = parts.filter((p) => Boolean(p.functionCall));
        if (fnCalls.length === 0) {
          const text = parts.map((p) => p.text || "").join(" ").trim();
          if (!text) break;
          return {
            intent: "AI_AGENT",
            usedAi: true,
            aiConfigured: true,
            executed: Boolean(ctx.refreshLeads || ctx.navigateTo),
            replyText: text,
            speakText: cleanSpoken(text),
            metrics: ctx.collectedMetrics,
            cards: ctx.collectedCards,
            pendingCreateLead: ctx.pendingCreateLead,
            navigateTo: ctx.navigateTo,
            contextLead: ctx.contextLead,
            refreshLeads: ctx.refreshLeads,
          };
        }

        contents.push({ role: "model", parts });
        const responseParts: Record<string, unknown>[] = [];
        for (const call of fnCalls) {
          if (!call.functionCall) continue;
          const result = await executeCrmTool(
            call.functionCall.name,
            call.functionCall.args ?? {},
            ctx
          );
          responseParts.push({
            functionResponse: { name: call.functionCall.name, response: { result } },
          });
        }
        contents.push({ role: "user", parts: responseParts });
      }
    } catch {
      // Fall through cleanly
    }
  }

  // OpenAI Tool-Calling Fallback if configured
  if (hasOpenAi && cfg.openaiApiKey && (cfg.llmProvider === "AUTO" || cfg.llmProvider === "OPENAI")) {
    try {
      const tools = GEMINI_TOOLS_SPEC.map((t) => ({
        type: "function" as const,
        function: {
          name: t.name,
          description: t.description,
          parameters: {
            type: "object",
            properties: Object.fromEntries(
              Object.entries(t.parameters.properties).map(([k, v]) => [k, { type: v.type.toLowerCase() }])
            ),
          },
        },
      }));

      const messages: Record<string, unknown>[] = [
        { role: "system", content: systemInstruction },
        ...history.slice(-6).map((h) => ({ role: h.role, content: h.text })),
        { role: "user", content: userText },
      ];

      for (let step = 0; step < 3; step++) {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.openaiApiKey}`,
          },
          body: JSON.stringify({ model: "gpt-4o-mini", messages, tools, temperature: 0.3, max_tokens: 450 }),
        });
        if (!res.ok) break;
        const data = (await res.json()) as {
          choices?: {
            message?: {
              content?: string | null;
              tool_calls?: { id: string; function: { name: string; arguments: string } }[];
            };
          }[];
        };
        const msg = data.choices?.[0]?.message;
        if (!msg) break;
        if (!msg.tool_calls || msg.tool_calls.length === 0) {
          const text = (msg.content || "").trim();
          if (!text) break;
          return {
            intent: "AI_AGENT",
            usedAi: true,
            aiConfigured: true,
            executed: Boolean(ctx.refreshLeads || ctx.navigateTo),
            replyText: text,
            speakText: cleanSpoken(text),
            metrics: ctx.collectedMetrics,
            cards: ctx.collectedCards,
            pendingCreateLead: ctx.pendingCreateLead,
            navigateTo: ctx.navigateTo,
            contextLead: ctx.contextLead,
            refreshLeads: ctx.refreshLeads,
          };
        }
        messages.push(msg);
        for (const tc of msg.tool_calls) {
          const parsedArgs = JSON.parse(tc.function.arguments || "{}") as Record<string, unknown>;
          const result = await executeCrmTool(tc.function.name, parsedArgs, ctx);
          messages.push({ role: "tool", tool_call_id: tc.id, content: JSON.stringify(result) });
        }
      }
    } catch {
      // Fall through cleanly
    }
  }

  return null;
}

// =========================================================================
// Rich 20+ Action Local Engine (Works with ZERO API Keys — ₹0 Forever)
// =========================================================================

const STAGE_ALIASES: { regex: RegExp; status: string; label: string }[] = [
  { regex: /\b(booked|booking\s+done|closed\s+won|deal\s+done|बुक)\b/i, status: "BOOKED", label: "Booked" },
  { regex: /\b(negotiation|negotiate|rate\s+talk|नेगोशिएशन)\b/i, status: "NEGOTIATION", label: "Negotiation" },
  { regex: /\b(site\s*visit\s*done|visit\s+completed|visit\s+ho\s+gayi)\b/i, status: "SITE_VISIT_DONE", label: "Site Visit Done" },
  { regex: /\b(vc\s*scheduled|video\s*call)\b/i, status: "VC_SCHEDULED", label: "VC Scheduled" },
  { regex: /\b(not\s*interested|rejected|nahi\s+chahiye)\b/i, status: "NOT_INTERESTED", label: "Not Interested" },
  { regex: /\b(lost|dropped|cancel)\b/i, status: "LOST", label: "Lost" },
  { regex: /\b(interested|pasand)\b/i, status: "INTERESTED", label: "Interested" },
  { regex: /\b(contacted|baat\s+hui|called)\b/i, status: "CONTACTED", label: "Contacted" },
  { regex: /\b(follow[\s-]*up)\b/i, status: "FOLLOW_UP", label: "Follow Up" },
];

function extractTargetLeadQuery(raw: string): string | undefined {
  const patterns = [
    /(?:lead|client|buyer)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i,
    /^([a-zA-Z\u0900-\u097F]{2,20})\s+(?:ko|ka|ki|ke)\b/i,
    /\b(?:for|of)\s+([a-zA-Z\u0900-\u097F]{2,20})\b/i,
    /(?:find|search|show|check|dikhao|batao|detail|details|status)\s+([a-zA-Z\u0900-\u097F]{2,20})/i,
  ];
  const stopWords = new Set([
    "aaj", "today", "kal", "tomorrow", "parso", "hot", "warm", "cold", "lead", "leads",
    "revenue", "finance", "project", "projects", "property", "properties", "meeting", "visit",
    "note", "notes", "follow", "stage", "status", "detail", "details", "scene", "team", "agent",
    "expense", "expenses", "commission", "commissions", "uski", "uska", "usko", "isse", "isko",
  ]);
  for (const pat of patterns) {
    const m = raw.match(pat);
    if (m?.[1]) {
      const candidate = m[1].trim().split(/\s+/)[0];
      if (!stopWords.has(candidate.toLowerCase())) return candidate;
    }
  }
  return undefined;
}

export async function runLocalVoiceAgent(
  rawText: string,
  ctx: ToolContext,
  aiConfigured: boolean
): Promise<VoiceAgentResult> {
  const lower = rawText.toLowerCase();

  // 1. Voice Navigation ("Finance page kholo", "Properties dikhao", "Open AI agents")
  if (/(open|go\s+to|kholo|le\s+chalo|chal|page|section|dikhao)/.test(lower)) {
    const matchedRoute = CRM_ROUTES.find((r) =>
      r.keywords.some((kw) => new RegExp(`\\b${kw.replace(/\s+/g, "\\s+")}\\b`, "i").test(lower))
    );
    if (
      matchedRoute &&
      (/(kholo|open|go\s+to|le\s+chalo|page)/.test(lower) ||
        matchedRoute.path !== "/crm/leads") // avoid hijacking "leads dikhao"
    ) {
      await executeCrmTool("navigate_crm", { path: matchedRoute.path }, ctx);
      const reply = `${matchedRoute.label} page khol diya hai.`;
      return {
        intent: "NAVIGATE",
        usedAi: false,
        aiConfigured,
        executed: true,
        replyText: reply,
        speakText: reply,
        cards: ctx.collectedCards,
        navigateTo: ctx.navigateTo,
      };
    }
  }

  // 2. Create Lead
  if (
    /(add\s+(?:a\s+|this\s+)?lead|new\s+lead|create\s+lead|naya\s+lead|lead\s+add|लीड\s*(?:ऐड|जोड़|डाल)|नाम\s+है)/.test(
      lower
    )
  ) {
    const mobileMatch = rawText.replace(/(\d)[\s-]+(?=\d)/g, "$1").match(/\b\d{6,13}\b/);
    const budgetMatch = rawText.match(/(\d+(?:\.\d+)?)\s*(cr|crore|lakh|lakhs|lac|l|k)\b/i);
    const bhkMatch = rawText.match(/\b([1-5])\s*bhk\b/i);
    let fullName = "";
    const np =
      rawText.match(/(?:naam\s*hai|name\s*is|name|lead\s*ka\s*naam|naam)\s*[:\-]?\s*([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i) ||
      rawText.match(/(?:add\s+lead|naya\s+lead|lead\s+add)\s+([a-zA-Z\u0900-\u097F]+)/i);
    if (np?.[1]) {
      fullName = np[1]
        .replace(/\b(ka|ki|ke|hai|number|mobile|phone|and|aur|client|interested)\b.*/i, "")
        .trim();
    }
    const interest = rawText.match(/interested\s+(?:hai\s+)?(?:in\s+)?([^,.;]+?)(?:\s+(?:aur|and|budget|number|phone|$))/i)?.[1]?.trim();

    await executeCrmTool(
      "prepare_create_lead",
      {
        fullName,
        mobile: mobileMatch?.[0] || "",
        trackingProject: interest || "",
        budget: budgetMatch ? `₹${budgetMatch[1]} ${budgetMatch[2][0].toUpperCase()}` : "",
        bhk: bhkMatch ? `${bhkMatch[1]} BHK` : "",
        temperature: /\b(hot|urgent)\b/i.test(lower) ? "HOT" : "WARM",
        notes: interest ? `Interested in ${interest}` : `Voice: ${rawText}`,
      },
      ctx
    );
    const reply = fullName
      ? `${fullName} ka lead preview ready hai — verify karke Save dabayein.`
      : "Lead preview ready hai — naam aur number check karke Save dabayein.";
    return {
      intent: "CREATE_LEAD",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      pendingCreateLead: ctx.pendingCreateLead,
    };
  }

  // 3. Trigger AI Call
  if (/(ai\s+call|call\s+lagao|call\s+karo|robot\s+call)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const res = (await executeCrmTool("trigger_ai_call", { leadNameOrId: q }, ctx)) as { error?: string; leadName?: string };
    const reply = res.error || `${res.leadName} ke liye AI qualification call queue kar di hai!`;
    return {
      intent: "TRIGGER_AI_CALL",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
    };
  }

  // 4. Open WhatsApp for lead
  if (/(whatsapp|wa\s+bhejo|message\s+bhejo)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const lead = await resolveLead(q, ctx.contextLeadId);
    if (!lead) {
      return {
        intent: "WHATSAPP_LEAD",
        usedAi: false,
        aiConfigured,
        replyText: "Kis lead ko WhatsApp bhejna hai? Buyer ka naam batayein.",
        speakText: "Kis lead ko WhatsApp bhejna hai?",
      };
    }
    ctx.contextLead = { id: lead.id, fullName: lead.fullName };
    const waUrl = buildWhatsappLink(lead.mobile, lead.fullName);
    return {
      intent: "WHATSAPP_LEAD",
      usedAi: false,
      aiConfigured,
      replyText: `${lead.fullName} ko WhatsApp bhejne ke liye neeche button par tap karein.`,
      speakText: `${lead.fullName} ka WhatsApp link ready hai.`,
      cards: [
        {
          title: `WhatsApp ${lead.fullName}`,
          subtitle: lead.mobile,
          badge: "OPEN WHATSAPP",
          whatsappUrl: waUrl,
          href: `/crm/leads/${lead.id}`,
        },
      ],
      contextLead: ctx.contextLead,
    };
  }

  // 5. Book Site Visit / Meeting
  if (/(book\s+(?:a\s+)?(?:site\s*)?visit|visit\s+(?:book|schedule|set)|site\s*visit\s+rakh|meeting\s+(?:book|schedule|fix|rakh))/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const { date, time } = parseDateAndTime(rawText);
    const projMatch = rawText.match(/(?:in|at|for|project)\s+([a-zA-Z0-9\s]{3,28}?)(?:\s+(?:on|at|kal|aaj|tomorrow|$))/i)?.[1]?.trim();
    const res = (await executeCrmTool(
      "book_site_visit",
      {
        leadNameOrId: q,
        projectName: projMatch,
        isoDate: date.toISOString(),
        time,
      },
      ctx
    )) as { error?: string; leadName?: string; visitDate?: string; visitTime?: string };
    const reply = res.error || `${res.leadName} ki site visit ${res.visitDate} ko ${res.visitTime} par book kar di gayi hai!`;
    return {
      intent: "BOOK_SITE_VISIT",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 6. Schedule Follow-up
  if (/(follow[\s-]*up\s+(?:set|lagao|rakh|schedule|kar)|kal\s+call|parso\s+call|remind\s+me\s+to\s+call)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const { date, time } = parseDateAndTime(rawText);
    const res = (await executeCrmTool(
      "schedule_followup",
      { leadNameOrId: q, isoDate: date.toISOString(), time, notes: rawText },
      ctx
    )) as { error?: string; leadName?: string; date?: string; time?: string };
    const reply = res.error || `${res.leadName} ka follow-up ${res.date} ko ${res.time} par set kar diya hai.`;
    return {
      intent: "SCHEDULE_FOLLOWUP",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 7. Add Note / Remark to Lead
  if (/(note\s+(?:add|likho|daal|save)|remark\s+(?:add|likho)|mein\s+likho)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const noteBody =
      rawText.match(/(?:likho|add|daal|save|that|ki)\s+(.+)$/i)?.[1]?.trim() || rawText;
    const res = (await executeCrmTool("add_lead_note", { leadNameOrId: q, note: noteBody }, ctx)) as {
      error?: string;
      leadName?: string;
    };
    const reply = res.error || `${res.leadName} ke profile mein note save kar diya hai.`;
    return {
      intent: "ADD_LEAD_NOTE",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 8. Assign Lead to Agent
  if (/(assign\s+(?:to|kar)|ko\s+assign)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const agentMatch = rawText.match(/(?:to|agent|ko)\s+([a-zA-Z]{2,20})\s*(?:ko|assign|$)/i)?.[1];
    const res = (await executeCrmTool(
      "assign_lead_to_agent",
      { leadNameOrId: q, agentName: agentMatch || "" },
      ctx
    )) as { error?: string; leadName?: string; agentName?: string };
    const reply = res.error || `${res.leadName} ko ${res.agentName} ko assign kar diya gaya hai.`;
    return {
      intent: "ASSIGN_LEAD",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 9. Update Temperature (Hot / Warm / Cold)
  if (/(mark\s+(?:as\s+)?(hot|warm|cold)|(hot|warm|cold)\s+(?:mark|kar\s*do|banao))/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const temp = /\bhot\b/i.test(lower) ? "HOT" : /\bcold\b/i.test(lower) ? "COLD" : "WARM";
    const res = (await executeCrmTool("update_lead", { leadNameOrId: q, temperature: temp }, ctx)) as {
      error?: string;
      lead?: { fullName: string; temperature: string };
    };
    const reply = res.error || `${res.lead?.fullName} ko ${res.lead?.temperature} intent mark kar diya gaya hai.`;
    return {
      intent: "UPDATE_TEMP",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 10. Update Stage
  const stageMatch = STAGE_ALIASES.find((s) => s.regex.test(lower));
  if (stageMatch && /(mark|move|stage|status|kar\s*do|banao|shift|update)/.test(lower)) {
    const q = extractTargetLeadQuery(rawText);
    const res = (await executeCrmTool(
      "update_lead",
      { leadNameOrId: q, status: stageMatch.status },
      ctx
    )) as { error?: string; lead?: { fullName: string } };
    const reply = res.error || `${res.lead?.fullName} ki stage "${stageMatch.label}" kar di gayi hai!`;
    return {
      intent: "UPDATE_STAGE",
      usedAi: false,
      aiConfigured,
      executed: !res.error,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
      refreshLeads: ctx.refreshLeads,
    };
  }

  // 11. Create Task / Reminder
  if (/(task\s+(?:add|banao|create)|remind\s+me|reminder\s+laga)/.test(lower)) {
    const title = rawText.replace(/(?:task\s+(?:add|banao|create)|remind\s+me\s+(?:to)?|reminder\s+laga(?:o)?)/i, "").trim() || rawText;
    const { date } = parseDateAndTime(rawText);
    const offset = Math.round((date.getTime() - dayBounds(0).start.getTime()) / 86400000);
    const res = (await executeCrmTool("create_task", { title, dueDateOffsetDays: Math.max(0, offset) }, ctx)) as { title?: string };
    const reply = `Task create ho gaya: "${res.title}"`;
    return {
      intent: "CREATE_TASK",
      usedAi: false,
      aiConfigured,
      executed: true,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
    };
  }

  // 12. Search Properties (flats, plots, villas, budget, city, BHK)
  if (/(propert|flat|bhk|plot|villa|inventory|available\s+unit)/.test(lower)) {
    const bhk = rawText.match(/\b([1-5])\s*bhk\b/i)?.[1];
    const price = rawText.match(/(?:under|below|tak|ke\s+andar)\s*(\d+)\s*(l|lakh|cr)/i);
    let maxLakhs: number | undefined;
    if (price?.[1]) {
      maxLakhs = price[2].toLowerCase().startsWith("c") ? Number(price[1]) * 100 : Number(price[1]);
    }
    const city = rawText.match(/\b(?:in|at|mein)\s+([a-zA-Z]{3,20})\b/i)?.[1];
    const res = (await executeCrmTool(
      "search_properties",
      {
        city: city && !/(flat|bhk|lakh|crore)/i.test(city) ? city : undefined,
        bhk: bhk ? Number(bhk) : undefined,
        maxPriceLakhs: maxLakhs,
      },
      ctx
    )) as { count: number };
    const reply =
      res.count === 0
        ? "Matching properties nahi mili — aap city ya budget change karke puch sakte hain."
        : `${res.count} matching properties mili hain — cards mein details aur prices dekhein.`;
    return {
      intent: "SEARCH_PROPERTIES",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
    };
  }

  // 13. Search Projects & New Launches
  if (/(project|projects|launch|launches|builder|society)/.test(lower)) {
    const city = rawText.match(/\b(?:in|at|mein)\s+([a-zA-Z]{3,20})\b/i)?.[1];
    const res = (await executeCrmTool(
      "search_projects",
      { city: city && !/(project|launch)/i.test(city) ? city : undefined },
      ctx
    )) as { projects: unknown[]; launches: unknown[] };
    const total = res.projects.length + res.launches.length;
    const reply =
      total === 0
        ? "Koi matching project ya new launch nahi mila."
        : `${res.projects.length} projects aur ${res.launches.length} new launches mile hain.`;
    return {
      intent: "SEARCH_PROJECTS",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
    };
  }

  // 14. Team / Agent Performance
  if (/(team|agent|leaderboard|staff|kisne\s+sabse|performance)/.test(lower)) {
    const res = (await executeCrmTool("get_team_performance", {}, ctx)) as {
      team: { name: string; leads: number; bookings: number }[];
    };
    const top = res.team[0];
    const reply = top
      ? `Top performer ${top.name} hain (${top.leads} leads, ${top.bookings} bookings). Team mein ${res.team.length} active members hain.`
      : "Abhi team data empty hai.";
    return {
      intent: "TEAM_PERFORMANCE",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
    };
  }

  // 15. Finance, Revenue, Expenses, Commissions
  if (/(revenue|collection|kamai|finance|expense|kharcha|commission|booking|payment)/.test(lower)) {
    const res = (await executeCrmTool("get_finance_summary", {}, ctx)) as {
      collectedTotal: string;
      collectedThisMonth: string;
      bookingsCount: number;
      expensesThisMonth: string;
      commissionsPending: string;
    };
    const reply = `Total collection ${res.collectedTotal} (${res.collectedThisMonth} is mahine), ${res.bookingsCount} bookings, is mahine ka expense ${res.expensesThisMonth}, aur pending commission ${res.commissionsPending} hai.`;
    return {
      intent: "FINANCE_OVERVIEW",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      metrics: ctx.collectedMetrics,
      cards: ctx.collectedCards,
    };
  }

  // 16. Hot Leads
  if (/(hot\s+lead|urgent\s+lead|priority)/.test(lower)) {
    const res = (await executeCrmTool("search_leads", { temperature: "HOT", limit: 6 }, ctx)) as { count: number };
    const reply = res.count === 0 ? "Abhi koi active Hot lead nahi hai." : `${res.count} active Hot leads mile hain.`;
    return {
      intent: "HOT_LEADS",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      cards: ctx.collectedCards,
      contextLead: ctx.contextLead,
    };
  }

  // 17. Today's Schedule / Meetings / Followups / Scene
  if (/(aaj|today|scene|meeting|visit|follow[\s-]*up|overdue|summary|brief|haal|status)/.test(lower)) {
    const res = (await executeCrmTool("get_today_schedule", {}, ctx)) as {
      todaysLeadsCount: number;
      siteVisitsToday: unknown[];
      appointmentsToday: unknown[];
      followUpsDue: number;
      overdueFollowUps: number;
      hotLeads: number;
    };
    const meets = res.siteVisitsToday.length + res.appointmentsToday.length;
    const reply = `Aaj ${res.todaysLeadsCount} naye leads aaye hain, ${meets} meetings/site visits scheduled hain, ${res.followUpsDue} follow-ups aaj due hain (${res.overdueFollowUps} overdue), aur ${res.hotLeads} hot leads active hain.`;
    return {
      intent: "TODAY_BRIEF",
      usedAi: false,
      aiConfigured,
      replyText: reply,
      speakText: reply,
      metrics: ctx.collectedMetrics,
      cards: ctx.collectedCards,
    };
  }

  // 18. Search Specific Lead by any word
  const query = extractTargetLeadQuery(rawText) || rawText.trim();
  if (query.length >= 2) {
    const res = (await executeCrmTool("search_leads", { query, limit: 5 }, ctx)) as { count: number };
    if (res.count > 0) {
      const reply = `"${query}" ke liye ${res.count} matching ${res.count === 1 ? "lead mila" : "leads mile"} — ab aap bol sakte hain "Uska follow-up kal 11 baje set karo" ya "Usse Hot mark karo".`;
      return {
        intent: "SEARCH_LEADS",
        usedAi: false,
        aiConfigured,
        replyText: reply,
        speakText: reply,
        cards: ctx.collectedCards,
        contextLead: ctx.contextLead,
      };
    }
  }

  return {
    intent: "HELP",
    usedAi: false,
    aiConfigured,
    replyText:
      'Main poore CRM mein kaam kar sakta hoon: Lead add/update/assign karna, stage ya Hot mark karna, follow-up ya site visit book karna, properties/projects dhundhna, revenue/expenses/team stats batana, aur kisi bhi page par navigate karna!',
    speakText:
      "Main lead add, update, follow-up, site visit, properties, finance aur navigation sab kuch kar sakta hoon.",
  };
}
