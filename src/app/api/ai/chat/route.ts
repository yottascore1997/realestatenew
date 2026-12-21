import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAiCompletion, getAiConfig } from "@/lib/ai/config";
import { formatINR } from "@/lib/utils";
import type { PropertyType } from "@prisma/client";

export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface LeadCaptureInput {
  name?: string;
  mobile?: string;
  email?: string;
  visitDate?: string;
  visitTime?: string;
  propertyId?: string;
}

function parseBuyerQuery(text: string, knownCities: string[]) {
  const lower = text.toLowerCase();

  // Extract BHK
  const bhkMatch = lower.match(/\b([1-6])\s*bhk\b/);
  const bhk = bhkMatch ? Number(bhkMatch[1]) : undefined;

  // Extract budget in INR
  let maxBudget: number | undefined;
  const crMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore)\b/);
  const lacMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)\b/);
  if (crMatch) {
    maxBudget = Math.round(parseFloat(crMatch[1]) * 10000000);
  } else if (lacMatch) {
    maxBudget = Math.round(parseFloat(lacMatch[1]) * 100000);
  }

  // Extract property type
  let propertyType: PropertyType | undefined;
  if (/\bvilla|bungalow\b/.test(lower)) propertyType = "VILLA";
  else if (/\bpenthouse\b/.test(lower)) propertyType = "PENTHOUSE";
  else if (/\bplot|land\b/.test(lower)) propertyType = "LAND";
  else if (/\bcommercial|office|shop\b/.test(lower)) propertyType = "COMMERCIAL";
  else if (/\bflat|apartment|bhk\b/.test(lower)) propertyType = "APARTMENT";

  // Extract city from known inventory cities + popular hubs
  const cityPool = Array.from(
    new Set([
      ...knownCities,
      "Mumbai",
      "Gurgaon",
      "Gurugram",
      "Pune",
      "Nagpur",
      "Thane",
      "Noida",
      "Bangalore",
      "Hyderabad",
      "Delhi",
    ])
  );
  const matchedCity = cityPool.find((c) => lower.includes(c.toLowerCase()));

  // Extract 10-digit Indian phone number
  const phoneMatch = text.match(/(?:\+91[\s-]?)?([6-9]\d{9})\b/);
  const extractedPhone = phoneMatch ? phoneMatch[1] : undefined;

  const wantsVisit = /\b(visit|tour|see|appointment|book|call|callback|dekhna)\b/.test(lower);

  return {
    bhk,
    maxBudget,
    propertyType,
    city: matchedCity === "Gurugram" ? "Gurgaon" : matchedCity,
    extractedPhone,
    wantsVisit,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      messages?: ChatMessage[];
      leadInput?: LeadCaptureInput;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const leadInput = body.leadInput;
    const combinedUserText = messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join(" \n ");

    // Fetch available inventory cities so parser recognizes all CRM cities
    const cityRows = await prisma.property.findMany({
      where: { status: "FOR_SALE" },
      select: { city: true },
      distinct: ["city"],
    });
    const knownCities = cityRows.map((c) => c.city).filter(Boolean);

    const parsed = parseBuyerQuery(combinedUserText, knownCities);

    // Search matching properties in Prisma
    const strictProperties = await prisma.property.findMany({
      where: {
        status: "FOR_SALE",
        ...(parsed.city ? { city: { contains: parsed.city } } : {}),
        ...(parsed.bhk ? { bedrooms: { gte: parsed.bhk } } : {}),
        ...(parsed.maxBudget ? { price: { lte: parsed.maxBudget * 1.15 } } : {}),
        ...(parsed.propertyType ? { type: parsed.propertyType } : {}),
      },
      orderBy: [{ featured: "desc" }, { price: "asc" }],
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        city: true,
        address: true,
        price: true,
        bedrooms: true,
        bathrooms: true,
        sqft: true,
        type: true,
        image: true,
        projectId: true,
      },
    });

    // If strict filter matched 0, fall back smoothly to featured properties
    const properties =
      strictProperties.length > 0
        ? strictProperties
        : await prisma.property.findMany({
            where: { status: "FOR_SALE" },
            orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
            take: 3,
            select: {
              id: true,
              title: true,
              slug: true,
              city: true,
              address: true,
              price: true,
              bedrooms: true,
              bathrooms: true,
              sqft: true,
              type: true,
              image: true,
              projectId: true,
            },
          });

    const formattedProperties = properties.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      city: p.city,
      address: p.address,
      price: Number(p.price),
      priceFormatted: formatINR(Number(p.price)),
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      sqft: p.sqft,
      type: p.type,
      image:
        p.image ||
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      projectId: p.projectId,
    }));

    // Handle Lead Capture + Optional Site Visit + Auto 30s Call Log
    const phone = leadInput?.mobile?.trim() || parsed.extractedPhone;
    let capturedLead: { id: string; fullName: string; mobile: string; siteVisitBooked: boolean } | null =
      null;

    if (phone && phone.replace(/\D/g, "").length >= 10) {
      const cleanMobile = phone.replace(/\D/g, "").slice(-10);
      const existing = await prisma.lead.findFirst({
        where: { mobile: { contains: cleanMobile } },
      });

      const cfg = await getAiConfig();
      const targetProp =
        formattedProperties.find((p) => p.id === leadInput?.propertyId) ?? formattedProperties[0];

      const leadData = {
        fullName: leadInput?.name?.trim() || "Website AI Visitor",
        mobile: cleanMobile,
        whatsapp: cleanMobile,
        email: leadInput?.email?.trim() || null,
        city: parsed.city || targetProp?.city || null,
        preferredLocation: parsed.city || targetProp?.address || null,
        bhk: parsed.bhk ? `${parsed.bhk} BHK` : null,
        budget: parsed.maxBudget ? `Up to ${formatINR(parsed.maxBudget)}` : null,
        budgetMax: parsed.maxBudget ?? null,
        propertyType:
          parsed.propertyType === "VILLA"
            ? ("VILLA" as const)
            : parsed.propertyType === "LAND"
              ? ("PLOT" as const)
              : parsed.propertyType === "COMMERCIAL"
                ? ("COMMERCIAL" as const)
                : ("FLAT" as const),
        projectId: targetProp?.projectId ?? null,
        source: "WEBSITE" as const,
        temperature: "HOT" as const,
        priority: "HIGH" as const,
        aiScore: 90,
        tags: ["AI Chatbot", "24/7 Concierge"],
        notes: `AI Chat Requirement:\n${combinedUserText.slice(-600)}`,
      };

      const savedLead = existing
        ? await prisma.lead.update({
            where: { id: existing.id },
            data: {
              temperature: "HOT",
              aiScore: 92,
              notes: `${existing.notes ?? ""}\n[AI Chatbot]: ${combinedUserText.slice(-300)}`.trim(),
            },
          })
        : await prisma.lead.create({
            data: {
              ...leadData,
              status: leadInput?.visitDate ? "SITE_VISIT_SCHEDULED" : "NEW",
              activities: {
                create: {
                  type: "LEAD_CREATED",
                  title: "Qualified by Website AI Chatbot",
                  description: `Matched ${formattedProperties.length} properties (${leadData.city ?? "All Cities"} ${leadData.bhk ?? ""})`,
                },
              },
            },
          });

      let siteVisitId: string | undefined;
      let visitBooked = false;

      if (leadInput?.visitDate) {
        const visit = await prisma.siteVisit.create({
          data: {
            leadId: savedLead.id,
            projectId: targetProp?.projectId ?? null,
            visitDate: new Date(leadInput.visitDate),
            visitTime: leadInput.visitTime || "11:00 AM",
            status: "SCHEDULED",
            feedback: `Booked directly via Website AI Chatbot for ${targetProp?.title ?? "Project"}`,
          },
        });
        siteVisitId = visit.id;
        visitBooked = true;

        await prisma.lead.update({
          where: { id: savedLead.id },
          data: { status: "SITE_VISIT_SCHEDULED" },
        });
      }

      if (cfg.autoCallNewLead) {
        await prisma.aiCallLog.create({
          data: {
            leadId: savedLead.id,
            leadName: savedLead.fullName,
            phone: cleanMobile,
            provider: cfg.voiceProvider,
            triggerType: "AUTO_30S",
            status: cfg.voiceProvider === "SIMULATOR" ? "QUEUED" : "RINGING",
            summary: visitBooked
              ? `Auto 30s confirmation call scheduled for ${leadInput?.visitDate} (${leadInput?.visitTime || "11:00 AM"}).`
              : `Auto 30s AI qualification callback queued after night/website chat.`,
            qualifiedBudget: leadData.budget,
            qualifiedLocation: leadData.preferredLocation,
            qualifiedBhk: leadData.bhk,
            visitBooked,
            siteVisitId,
          },
        });
      }

      capturedLead = {
        id: savedLead.id,
        fullName: savedLead.fullName,
        mobile: savedLead.mobile,
        siteVisitBooked: visitBooked,
      };
    }

    // Generate Reply via OpenAI/Gemini when configured, else Smart Hinglish/English Fallback
    const lastUserMessage =
      messages.filter((m) => m.role === "user").slice(-1)[0]?.content ?? "";

    const inventoryContext = formattedProperties
      .map(
        (p, idx) =>
          `${idx + 1}. ${p.title} (${p.city}, ${p.address}) - ${p.priceFormatted} | ${p.bedrooms} BHK | ${p.sqft ?? "N/A"} sq.ft`
      )
      .join("\n");

    const aiReply = await generateAiCompletion({
      systemPrompt: `You are a friendly 24/7 Indian Real Estate AI Property Advisor for a premium brokerage.
Reply concisely in Hinglish (or match buyer's language) in 2-4 crisp sentences.
ONLY recommend properties from this live database inventory:
${inventoryContext || "No exact properties matched right now."}
If buyer hasn't shared phone/name or visit time yet, politely invite them to click "Book Site Visit" or share their number for instant floor plans & 30-second advisor callback. Never invent prices or fake projects.`,
      userPrompt: `Buyer query: "${lastUserMessage}"\nLead captured: ${capturedLead ? `Yes (${capturedLead.fullName})` : "Not yet"}`,
      temperature: 0.45,
      maxTokens: 260,
    });

    let replyText = aiReply?.text;
    let mode: "OPENAI" | "GEMINI" | "SMART_FALLBACK" = aiReply?.providerUsed ?? "SMART_FALLBACK";

    if (!replyText) {
      mode = "SMART_FALLBACK";
      if (capturedLead?.siteVisitBooked) {
        replyText = `Dhanyawad ${capturedLead.fullName}! Aapka Site Visit ${leadInput?.visitDate} (${leadInput?.visitTime || "11:00 AM"}) ke liye confirm ho gaya hai. Hamara AI/Senior Advisor 30 seconds mein aapke number ${capturedLead.mobile} par confirmation share kar dega.`;
      } else if (capturedLead) {
        replyText = `Shukriya ${capturedLead.fullName}! Aapki requirement CRM mein save ho gayi hai aur matching options neeche ready hain. Aap chahein to yahin se 1 click mein Free Site Visit book kar sakte hain.`;
      } else if (strictProperties.length > 0) {
        const filterSummary = [
          parsed.bhk ? `${parsed.bhk} BHK` : null,
          parsed.city ? parsed.city : null,
          parsed.maxBudget ? `under ${formatINR(parsed.maxBudget)}` : null,
        ]
          .filter(Boolean)
          .join(" · ");
        replyText = `Great choice! ${filterSummary ? `(${filterSummary}) ke liye ` : ""}aapke budget ke hisaab se yeh ${formattedProperties.length} verified properties sabse best match karti hain. Floor plan ya Free Site Visit ke liye kisi bhi property par "Book Visit" click karein!`;
      } else if (formattedProperties.length > 0) {
        replyText = `Is exact filter par abhi koi flat nahi mila, lekin hamare top curated residences neeche diye hain. Aap apni preferred city (e.g. Nagpur, Mumbai, Gurgaon), BHK aur budget bataiye — main exact match nikal deta hoon!`;
      } else {
        replyText =
          "Namaste! Abhi apni preferred city, BHK (2/3/4 BHK) aur approximate budget (e.g. ₹80 Lakh – ₹1.5 Cr) share karein taaki main aapko best verified options dikha sakun.";
      }
    }

    return NextResponse.json({
      reply: replyText,
      mode,
      properties: formattedProperties,
      parsedFilters: parsed,
      capturedLead,
    });
  } catch (error) {
    console.error("POST /api/ai/chat error:", error);
    return NextResponse.json({ error: "Chatbot service error" }, { status: 500 });
  }
}
