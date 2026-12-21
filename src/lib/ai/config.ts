import { prisma } from "@/lib/prisma";

export interface ResolvedAiConfig {
  id: string;
  llmProvider: string;
  openaiApiKey: string | null;
  geminiApiKey: string | null;
  chatbotEnabled: boolean;
  chatbotGreeting: string;
  voiceProvider: string;
  voiceApiKey: string | null;
  voiceAgentId: string | null;
  voiceFromNumber: string | null;
  autoCallNewLead: boolean;
  autoCallDelaySec: number;
  metaAccessToken: string | null;
  metaAdAccountId: string | null;
  metaPageId: string | null;
  metaWebhookSecret: string | null;
  instagramAccountId: string | null;
  socialVideoProvider: string;
  socialVideoApiKey: string | null;
}

const DEFAULT_GREETING =
  "Namaste! Main aapka 24/7 AI Property Advisor hoon. Aap kis city, budget aur BHK (2/3/4 BHK ya Villa) mein property dekh rahe hain?";

export async function getAiConfig(): Promise<ResolvedAiConfig> {
  let row = await prisma.aiAgentSettings.findFirst();
  if (!row) {
    row = await prisma.aiAgentSettings.create({
      data: {
        llmProvider: "AUTO",
        chatbotEnabled: true,
        chatbotGreeting: DEFAULT_GREETING,
        voiceProvider: "SIMULATOR",
        autoCallNewLead: true,
        autoCallDelaySec: 30,
        socialVideoProvider: "TEMPLATE",
      },
    });
  }

  return {
    id: row.id,
    llmProvider: row.llmProvider,
    openaiApiKey: row.openaiApiKey || process.env.OPENAI_API_KEY || null,
    geminiApiKey: row.geminiApiKey || process.env.GEMINI_API_KEY || null,
    chatbotEnabled: row.chatbotEnabled,
    chatbotGreeting: row.chatbotGreeting || DEFAULT_GREETING,
    voiceProvider: row.voiceProvider,
    voiceApiKey: row.voiceApiKey || process.env.VOICE_API_KEY || null,
    voiceAgentId: row.voiceAgentId || process.env.VOICE_AGENT_ID || null,
    voiceFromNumber: row.voiceFromNumber || process.env.VOICE_FROM_NUMBER || null,
    autoCallNewLead: row.autoCallNewLead,
    autoCallDelaySec: row.autoCallDelaySec,
    metaAccessToken: row.metaAccessToken || process.env.META_ACCESS_TOKEN || null,
    metaAdAccountId: row.metaAdAccountId || process.env.META_AD_ACCOUNT_ID || null,
    metaPageId: row.metaPageId || process.env.META_PAGE_ID || null,
    metaWebhookSecret: row.metaWebhookSecret || process.env.META_WEBHOOK_SECRET || null,
    instagramAccountId: row.instagramAccountId || process.env.INSTAGRAM_ACCOUNT_ID || null,
    socialVideoProvider: row.socialVideoProvider,
    socialVideoApiKey: row.socialVideoApiKey || process.env.SOCIAL_VIDEO_API_KEY || null,
  };
}

export function maskSecret(val: string | null): string {
  if (!val) return "";
  if (val.length <= 8) return "••••••••";
  return `••••••${val.slice(-4)}`;
}

export async function generateAiCompletion({
  systemPrompt,
  userPrompt,
  temperature = 0.5,
  maxTokens = 700,
}: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<{ text: string; providerUsed: "OPENAI" | "GEMINI" } | null> {
  const cfg = await getAiConfig();

  const tryOpenAi =
    (cfg.llmProvider === "AUTO" || cfg.llmProvider === "OPENAI") &&
    Boolean(cfg.openaiApiKey);
  const tryGemini =
    (cfg.llmProvider === "AUTO" || cfg.llmProvider === "GEMINI") &&
    Boolean(cfg.geminiApiKey);

  if (tryOpenAi && cfg.openaiApiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature,
          max_tokens: maxTokens,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return { text, providerUsed: "OPENAI" };
      }
    } catch {
      // Fall through silently to Gemini or Smart Fallback
    }
  }

  if (tryGemini && cfg.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(cfg.geminiApiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { temperature, maxOutputTokens: maxTokens },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, providerUsed: "GEMINI" };
      }
    } catch {
      // Fall through silently to Smart Fallback
    }
  }

  return null;
}
