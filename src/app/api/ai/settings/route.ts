import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAiConfig, maskSecret } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cfg = await getAiConfig();
    return NextResponse.json({
      llmProvider: cfg.llmProvider,
      hasOpenaiKey: Boolean(cfg.openaiApiKey),
      openaiKeyMasked: maskSecret(cfg.openaiApiKey),
      hasGeminiKey: Boolean(cfg.geminiApiKey),
      geminiKeyMasked: maskSecret(cfg.geminiApiKey),
      chatbotEnabled: cfg.chatbotEnabled,
      chatbotGreeting: cfg.chatbotGreeting,

      voiceProvider: cfg.voiceProvider,
      hasVoiceKey: Boolean(cfg.voiceApiKey),
      voiceKeyMasked: maskSecret(cfg.voiceApiKey),
      voiceAgentId: cfg.voiceAgentId ?? "",
      voiceFromNumber: cfg.voiceFromNumber ?? "",
      autoCallNewLead: cfg.autoCallNewLead,
      autoCallDelaySec: cfg.autoCallDelaySec,

      hasMetaToken: Boolean(cfg.metaAccessToken),
      metaTokenMasked: maskSecret(cfg.metaAccessToken),
      metaAdAccountId: cfg.metaAdAccountId ?? "",
      metaPageId: cfg.metaPageId ?? "",
      metaWebhookSecret: cfg.metaWebhookSecret ?? "",
      instagramAccountId: cfg.instagramAccountId ?? "",
      socialVideoProvider: cfg.socialVideoProvider,
      hasSocialVideoKey: Boolean(cfg.socialVideoApiKey),
      socialVideoKeyMasked: maskSecret(cfg.socialVideoApiKey),
    });
  } catch (error) {
    console.error("GET /api/ai/settings error:", error);
    return NextResponse.json({ error: "Failed to load AI settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const current = await getAiConfig();
    const dbRow = await prisma.aiAgentSettings.findUnique({ where: { id: current.id } });
    if (!dbRow) {
      return NextResponse.json({ error: "Settings record missing" }, { status: 404 });
    }

    const cleanSecret = (incoming: unknown, existing: string | null) => {
      if (typeof incoming !== "string") return existing;
      const trimmed = incoming.trim();
      if (!trimmed) return existing;
      if (trimmed.startsWith("••••")) return existing;
      return trimmed;
    };

    const updated = await prisma.aiAgentSettings.update({
      where: { id: current.id },
      data: {
        llmProvider: typeof body.llmProvider === "string" ? body.llmProvider : dbRow.llmProvider,
        openaiApiKey: body.clearOpenaiKey ? null : cleanSecret(body.openaiApiKey, dbRow.openaiApiKey),
        geminiApiKey: body.clearGeminiKey ? null : cleanSecret(body.geminiApiKey, dbRow.geminiApiKey),
        chatbotEnabled:
          typeof body.chatbotEnabled === "boolean" ? body.chatbotEnabled : dbRow.chatbotEnabled,
        chatbotGreeting:
          typeof body.chatbotGreeting === "string" && body.chatbotGreeting.trim()
            ? body.chatbotGreeting.trim()
            : dbRow.chatbotGreeting,

        voiceProvider: typeof body.voiceProvider === "string" ? body.voiceProvider : dbRow.voiceProvider,
        voiceApiKey: body.clearVoiceKey ? null : cleanSecret(body.voiceApiKey, dbRow.voiceApiKey),
        voiceAgentId:
          typeof body.voiceAgentId === "string" ? body.voiceAgentId.trim() || null : dbRow.voiceAgentId,
        voiceFromNumber:
          typeof body.voiceFromNumber === "string"
            ? body.voiceFromNumber.trim() || null
            : dbRow.voiceFromNumber,
        autoCallNewLead:
          typeof body.autoCallNewLead === "boolean" ? body.autoCallNewLead : dbRow.autoCallNewLead,
        autoCallDelaySec:
          typeof body.autoCallDelaySec === "number"
            ? Math.max(5, Math.min(300, body.autoCallDelaySec))
            : dbRow.autoCallDelaySec,

        metaAccessToken: body.clearMetaToken
          ? null
          : cleanSecret(body.metaAccessToken, dbRow.metaAccessToken),
        metaAdAccountId:
          typeof body.metaAdAccountId === "string"
            ? body.metaAdAccountId.trim() || null
            : dbRow.metaAdAccountId,
        metaPageId:
          typeof body.metaPageId === "string" ? body.metaPageId.trim() || null : dbRow.metaPageId,
        metaWebhookSecret:
          typeof body.metaWebhookSecret === "string"
            ? body.metaWebhookSecret.trim() || null
            : dbRow.metaWebhookSecret,
        instagramAccountId:
          typeof body.instagramAccountId === "string"
            ? body.instagramAccountId.trim() || null
            : dbRow.instagramAccountId,
        socialVideoProvider:
          typeof body.socialVideoProvider === "string"
            ? body.socialVideoProvider
            : dbRow.socialVideoProvider,
        socialVideoApiKey: body.clearSocialVideoKey
          ? null
          : cleanSecret(body.socialVideoApiKey, dbRow.socialVideoApiKey),
      },
    });

    return NextResponse.json({ success: true, id: updated.id });
  } catch (error) {
    console.error("PUT /api/ai/settings error:", error);
    return NextResponse.json({ error: "Failed to save AI settings" }, { status: 500 });
  }
}
