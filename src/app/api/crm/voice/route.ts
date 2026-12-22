import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { getAiConfig } from "@/lib/ai/config";
import {
  buildWhatsappLink,
  cleanSpoken,
  createLeadFromDraft,
  runLocalVoiceAgent,
  runSmartAiVoiceAgent,
  type LeadDraftPayload,
  type ToolContext,
} from "@/lib/ai/crm-voice-tools";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      text?: string;
      history?: { role: "user" | "assistant"; text: string }[];
      contextLead?: { id: string; fullName: string } | null;
      confirmCreateLead?: LeadDraftPayload;
    };

    const cfg = await getAiConfig();
    const aiConfigured = Boolean(cfg.geminiApiKey || cfg.openaiApiKey);

    if (body.confirmCreateLead) {
      const result = await createLeadFromDraft(body.confirmCreateLead, session.userId);
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      const replyText = `${result.lead.fullName} (${result.lead.mobile}) ka lead CRM mein add ho gaya hai!`;
      return NextResponse.json({
        intent: "CREATE_LEAD",
        usedAi: false,
        aiConfigured,
        executed: true,
        refreshLeads: true,
        replyText,
        speakText: cleanSpoken(replyText),
        contextLead: { id: result.lead.id, fullName: result.lead.fullName },
        cards: [
          {
            title: result.lead.fullName,
            subtitle: `${result.lead.mobile}${result.lead.trackingProject ? ` · ${result.lead.trackingProject}` : ""}`,
            badge: "NEW LEAD",
            href: `/crm/leads/${result.lead.id}`,
            tel: `tel:${result.lead.mobile}`,
            whatsappUrl: buildWhatsappLink(result.lead.mobile, result.lead.fullName),
          },
        ],
      });
    }

    const rawText = (body.text ?? "").trim();
    if (!rawText) {
      return NextResponse.json({ error: "Voice command text is required" }, { status: 400 });
    }

    const ctx: ToolContext = {
      userId: session.userId,
      contextLeadId: body.contextLead?.id,
      contextLead: body.contextLead ?? null,
      collectedCards: [],
      collectedMetrics: [],
    };

    const aiResult = await runSmartAiVoiceAgent(rawText, body.history ?? [], ctx);
    if (aiResult) {
      return NextResponse.json(aiResult);
    }

    const localResult = await runLocalVoiceAgent(rawText, ctx, aiConfigured);
    return NextResponse.json(localResult);
  } catch (error) {
    console.error("POST /api/crm/voice error:", error);
    return NextResponse.json({ error: "Voice command failed" }, { status: 500 });
  }
}
