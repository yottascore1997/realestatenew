import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAiCompletion, getAiConfig } from "@/lib/ai/config";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cfg = await getAiConfig();
    const posts = await prisma.socialMediaPost.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return NextResponse.json({
      hasInstagramConnected: Boolean(cfg.instagramAccountId && cfg.metaAccessToken),
      videoProvider: cfg.socialVideoProvider,
      posts,
    });
  } catch (error) {
    console.error("GET /api/ai/social error:", error);
    return NextResponse.json({ error: "Failed to fetch social posts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      platform?: "INSTAGRAM_REEL" | "YOUTUBE_SHORTS" | "FACEBOOK" | "LINKEDIN";
      projectId?: string;
      propertyId?: string;
      topic?: string;
      ctaKeyword?: string;
    };

    const platform = body.platform || "INSTAGRAM_REEL";
    const ctaKeyword = body.ctaKeyword?.trim() || "LEADS";

    const [project, property] = await Promise.all([
      body.projectId ? prisma.project.findUnique({ where: { id: body.projectId } }) : null,
      body.propertyId ? prisma.property.findUnique({ where: { id: body.propertyId } }) : null,
    ]);

    const subjectTitle =
      property?.title ||
      project?.name ||
      body.topic?.trim() ||
      "Luxury 3 BHK Residences Tour";
    const city = property?.city || project?.city || "Prime City";
    const priceLabel = property
      ? formatINR(Number(property.price))
      : project?.priceFrom
        ? `Starts ${formatINR(Number(project.priceFrom))}`
        : "Exclusive Launch Pricing";
    const mediaUrl =
      property?.image ||
      project?.image ||
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1080&q=85";

    const aiReel = await generateAiCompletion({
      systemPrompt:
        "You are a viral Indian Real Estate Social Media Director. Return valid JSON only with keys: hook, script, caption, hashtags.",
      userPrompt: `Write a high-converting 30-sec ${platform} script in Hinglish for "${subjectTitle}" in ${city} (${priceLabel}). End with CTA: Comment '${ctaKeyword}' to get full floor plan & pricing in DM.`,
      temperature: 0.7,
      maxTokens: 500,
    });

    let hook = `${city} mein ${priceLabel} ka aisa luxury flat shayad hi dekha ho!`;
    let script = `[0-3s HOOK — Fast Drone Entry]\n"${hook}"\n\n[3-12s LIVING & BALCONY]\n"Ye hai ${subjectTitle} — double-height sunlit living room, modular kitchen aur open skyline view ke saath."\n\n[12-22s AMENITIES & LOCATION]\n"Clubhouse, infinity pool, zero brokerage aur top connectivity — sab kuch ready hai."\n\n[22-30s CTA — Text Overlay]\n"Floor plan, exact price sheet aur VIP site visit ke liye comment karein '${ctaKeyword}' — main turant DM bhejta hun!"`;
    let caption = `${subjectTitle}, ${city} (${priceLabel})\n\nZero brokerage · Direct developer inventory · Instant site visit.\nComment "${ctaKeyword}" for complete brochure & floor plans!`;
    let hashtags = `#RealEstateIndia #${city.replace(/\s+/g, "")}Homes #LuxuryApartments #PropertyInvestment #ZeroBrokerage`;

    if (aiReel?.text) {
      try {
        const clean = aiReel.text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean) as {
          hook?: string;
          script?: string;
          caption?: string;
          hashtags?: string;
        };
        if (parsed.hook) hook = parsed.hook;
        if (parsed.script) script = parsed.script;
        if (parsed.caption) caption = parsed.caption;
        if (parsed.hashtags) hashtags = parsed.hashtags;
      } catch {
        // Use structured template above cleanly
      }
    }

    const post = await prisma.socialMediaPost.create({
      data: {
        title: subjectTitle,
        platform,
        projectId: project?.id ?? null,
        propertyId: property?.id ?? null,
        hook,
        script,
        caption,
        hashtags,
        mediaUrl,
        status: "DRAFT",
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/social error:", error);
    return NextResponse.json({ error: "Failed to generate social reel post" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id: string;
      action: "PUBLISH" | "SCHEDULE" | "DELETE";
      scheduledFor?: string;
      script?: string;
      caption?: string;
    };

    if (body.action === "DELETE") {
      await prisma.socialMediaPost.delete({ where: { id: body.id } });
      return NextResponse.json({ deleted: true });
    }

    const existing = await prisma.socialMediaPost.findUnique({ where: { id: body.id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const cfg = await getAiConfig();
    let livePublished = false;

    // Optional live Instagram Graph API container publish if credentials exist
    if (
      body.action === "PUBLISH" &&
      existing.platform === "INSTAGRAM_REEL" &&
      cfg.instagramAccountId &&
      cfg.metaAccessToken &&
      existing.mediaUrl
    ) {
      try {
        const containerRes = await fetch(
          `https://graph.facebook.com/v20.0/${encodeURIComponent(cfg.instagramAccountId)}/media`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              image_url: existing.mediaUrl,
              caption: `${existing.caption ?? ""}\n\n${existing.hashtags ?? ""}`,
              access_token: cfg.metaAccessToken,
            }),
          }
        );
        if (containerRes.ok) {
          const cData = (await containerRes.json()) as { id?: string };
          if (cData.id) {
            await fetch(
              `https://graph.facebook.com/v20.0/${encodeURIComponent(cfg.instagramAccountId)}/media_publish`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  creation_id: cData.id,
                  access_token: cfg.metaAccessToken,
                }),
              }
            );
            livePublished = true;
          }
        }
      } catch {
        // Fallback cleanly to scheduled/published status in CRM
      }
    }

    const updated = await prisma.socialMediaPost.update({
      where: { id: body.id },
      data: {
        script: body.script ?? existing.script,
        caption: body.caption ?? existing.caption,
        status: body.action === "PUBLISH" ? "PUBLISHED" : "SCHEDULED",
        scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : existing.scheduledFor,
        publishedAt: body.action === "PUBLISH" ? new Date() : existing.publishedAt,
      },
    });

    return NextResponse.json({ ...updated, livePublished });
  } catch (error) {
    console.error("PATCH /api/ai/social error:", error);
    return NextResponse.json({ error: "Failed to update social post" }, { status: 500 });
  }
}
