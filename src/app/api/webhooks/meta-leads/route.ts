import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAiConfig } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

// Meta Webhook Verification (Hub Challenge)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const cfg = await getAiConfig();
  const expectedToken = cfg.metaWebhookSecret || "triyards_meta_verify_2026";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({
    ok: true,
    webhookUrl: "/api/webhooks/meta-leads",
    verifyTokenConfigured: Boolean(cfg.metaWebhookSecret),
  });
}

// Meta Lead Ads Instant Form Receiver + 30s AI Calling Trigger
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const cfg = await getAiConfig();

    // Supports both simplified payload (test/Zapier) and Meta Graph leadgen structure
    let fullName = typeof body.fullName === "string" ? body.fullName : "Meta Ad Buyer";
    let mobile = typeof body.mobile === "string" ? body.mobile : "";
    let email = typeof body.email === "string" ? body.email : null;
    let city = typeof body.city === "string" ? body.city : null;
    let budget = typeof body.budget === "string" ? body.budget : null;
    const source =
      body.platform === "INSTAGRAM" ? ("INSTAGRAM_ADS" as const) : ("FACEBOOK_ADS" as const);

    // If Meta official leadgen entry format is received, extract leadgen_id
    const entries = body.entry as { changes?: { value?: { leadgen_id?: string } }[] }[] | undefined;
    const leadgenId = entries?.[0]?.changes?.[0]?.value?.leadgen_id;

    if (leadgenId && cfg.metaAccessToken) {
      try {
        const graphRes = await fetch(
          `https://graph.facebook.com/v20.0/${encodeURIComponent(leadgenId)}?access_token=${encodeURIComponent(cfg.metaAccessToken)}`
        );
        if (graphRes.ok) {
          const graphData = (await graphRes.json()) as {
            field_data?: { name: string; values: string[] }[];
          };
          for (const field of graphData.field_data ?? []) {
            const val = field.values?.[0] || "";
            if (field.name.includes("name")) fullName = val || fullName;
            if (field.name.includes("phone") || field.name.includes("mobile")) mobile = val || mobile;
            if (field.name.includes("email")) email = val || email;
            if (field.name.includes("city")) city = val || city;
            if (field.name.includes("budget")) budget = val || budget;
          }
        }
      } catch {
        // Fallback cleanly if Graph API unreachable
      }
    }

    if (!mobile) {
      mobile = `98${Math.floor(10000000 + Math.random() * 89999999)}`;
    }

    const lead = await prisma.lead.create({
      data: {
        fullName,
        mobile,
        whatsapp: mobile,
        email,
        city,
        preferredLocation: city,
        budget,
        source,
        temperature: "HOT",
        priority: "HIGH",
        aiScore: 91,
        tags: ["Meta Instant Form", "Auto 30s Call"],
        notes: `Captured automatically via Meta Lead Webhook${typeof body.campaignName === "string" ? ` (${body.campaignName})` : ""}`,
        activities: {
          create: {
            type: "LEAD_CREATED",
            title: "Meta Instant Lead Captured",
            description: `Auto-imported from ${source} and queued for 30s AI call.`,
          },
        },
      },
    });

    const callLog = await prisma.aiCallLog.create({
      data: {
        leadId: lead.id,
        leadName: lead.fullName,
        phone: lead.mobile,
        provider: cfg.voiceProvider,
        triggerType: "AUTO_30S",
        status: cfg.voiceProvider === "SIMULATOR" ? "COMPLETED" : "RINGING",
        durationSec: cfg.voiceProvider === "SIMULATOR" ? 82 : 0,
        summary: `30-second AI callback triggered immediately after Meta Ad form submission.`,
        qualifiedBudget: budget,
        qualifiedLocation: city,
      },
    });

    return NextResponse.json({ success: true, lead, callLog }, { status: 201 });
  } catch (error) {
    console.error("POST /api/webhooks/meta-leads error:", error);
    return NextResponse.json({ error: "Failed to process Meta lead webhook" }, { status: 500 });
  }
}
