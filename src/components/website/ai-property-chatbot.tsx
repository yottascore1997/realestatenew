"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  Send,
  X,
  MapPin,
  BedDouble,
  Calendar,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  PhoneCall,
} from "lucide-react";

interface ChatProperty {
  id: string;
  title: string;
  slug: string;
  city: string;
  address: string;
  priceFormatted: string;
  bedrooms: number;
  sqft: number | null;
  image: string;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  properties?: ChatProperty[];
  mode?: string;
}

const STARTER_CHIPS = [
  "3 BHK flats under 1.5 Cr",
  "2 BHK options",
  "Luxury villa options",
  "Book a site visit",
];

export function AiPropertyChatbot({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste! Main aapka 24/7 AI Property Concierge hoon. Kis city, BHK aur budget mein property dekh rahe hain? Raat ho ya din, matching flats aur site visit turant milenge.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Inline quick visit/callback form state
  const [bookingProp, setBookingProp] = useState<ChatProperty | null>(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadMobile, setLeadMobile] = useState("");
  const [visitDate, setVisitDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [visitTime, setVisitTime] = useState("11:00 AM");
  const [capturedBanner, setCapturedBanner] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, showLeadForm]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextUser: ChatItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, nextUser];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Aapki query save ho gayi hai!",
          properties: Array.isArray(data.properties) ? data.properties : [],
          mode: data.mode,
        },
      ]);
      if (data.capturedLead) {
        setCapturedBanner(
          `Saved: ${data.capturedLead.fullName} (${data.capturedLead.mobile}) — 30s AI callback queued`
        );
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Network issue aaya, kripya dubara try karein.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadMobile.trim() || loading) return;
    setLoading(true);

    const summaryMsg = bookingProp
      ? `Book site visit for ${bookingProp.title} (${bookingProp.city})`
      : "Request immediate callback & site visit";

    const nextHistory: ChatItem[] = [
      ...messages,
      { id: `u-${Date.now()}`, role: "user", content: summaryMsg },
    ];
    setMessages(nextHistory);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          leadInput: {
            name: leadName.trim() || "Website Visitor",
            mobile: leadMobile.trim(),
            visitDate,
            visitTime,
            propertyId: bookingProp?.id,
          },
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Visit confirmed! Hamara advisor jaldi call karega.",
        },
      ]);
      setCapturedBanner(
        `Visit Booked (${visitDate}, ${visitTime}) · AI 30s call triggered for ${leadMobile}`
      );
      setShowLeadForm(false);
      setBookingProp(null);
      setLeadName("");
      setLeadMobile("");
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Booking submit karne me error aaya. Please dubara try karein.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#d9d2ff] bg-white shadow-2xl shadow-[#151236]/25 sm:right-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-[#151236] via-[#2b2079] to-[#5b45ff] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-extrabold">AI Property Concierge</p>
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            </div>
            <p className="text-[11px] font-medium text-indigo-100/90">
              24/7 Live Matching · Instant Visit Booking
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI Advisor"
          className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {capturedBanner && (
        <div className="flex items-center gap-2 border-b border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[11px] font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="truncate">{capturedBanner}</span>
        </div>
      )}

      {/* Messages */}
      <div className="max-h-[360px] flex-1 space-y-3 overflow-y-auto bg-[#f8f7ff] p-3.5">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-end" : "space-y-2"}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-3.5 py-2 text-xs font-medium text-white shadow-sm"
                  : "max-w-[92%] rounded-2xl rounded-bl-sm border border-[#e3deff] bg-white px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#151236] shadow-sm"
              }
            >
              {m.content}
            </div>

            {m.properties && m.properties.length > 0 && (
              <div className="space-y-2 pl-1">
                {m.properties.map((p) => (
                  <div
                    key={p.id}
                    className="overflow-hidden rounded-xl border border-[#e3deff] bg-white p-2.5 shadow-sm"
                  >
                    <div className="flex gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-14 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold text-[#151236]">{p.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] font-semibold text-[#5f5d7a]">
                          <MapPin className="h-3 w-3 shrink-0 text-[#5b45ff]" />
                          {p.city} · {p.address}
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#5b45ff]">
                            {p.priceFormatted}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4f4b6e]">
                            <BedDouble className="h-3 w-3" /> {p.bedrooms} BHK
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2 border-t border-[#f0edff] pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingProp(p);
                          setShowLeadForm(true);
                        }}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#5b45ff] py-1.5 text-[11px] font-bold text-white transition hover:bg-[#4338ca]"
                      >
                        <Calendar className="h-3 w-3" /> Book Visit
                      </button>
                      <Link
                        href={`/properties/${p.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e3deff] px-2.5 py-1.5 text-[11px] font-bold text-[#151236] transition hover:bg-[#f3f1ff]"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5b45ff]">
            <Sparkles className="h-3.5 w-3.5 animate-spin" /> Matching live inventory...
          </div>
        )}

        {/* Inline Site Visit / Instant Callback Capture */}
        {showLeadForm && (
          <form
            onSubmit={handleBookSubmit}
            className="space-y-2 rounded-xl border border-[#c7beff] bg-white p-3 shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#151236]">
                <PhoneCall className="h-3.5 w-3.5 text-[#5b45ff]" />
                {bookingProp ? `Visit: ${bookingProp.title}` : "Book Visit / 30s AI Callback"}
              </p>
              <button
                type="button"
                onClick={() => setShowLeadForm(false)}
                className="text-[11px] font-bold text-[#5f5d7a] hover:text-[#151236]"
              >
                Cancel
              </button>
            </div>
            <input
              type="text"
              placeholder="Your Name"
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              className="w-full rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1.5 text-xs text-[#151236] outline-none focus:border-[#5b45ff]"
            />
            <input
              type="tel"
              required
              placeholder="10-digit Mobile / WhatsApp *"
              value={leadMobile}
              onChange={(e) => setLeadMobile(e.target.value)}
              className="w-full rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1.5 text-xs text-[#151236] outline-none focus:border-[#5b45ff]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 py-1.5 text-xs text-[#151236] outline-none"
              />
              <select
                value={visitTime}
                onChange={(e) => setVisitTime(e.target.value)}
                className="rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-2 py-1.5 text-xs text-[#151236] outline-none"
              >
                <option>10:30 AM</option>
                <option>11:00 AM</option>
                <option>02:30 PM</option>
                <option>05:00 PM</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
            >
              Confirm Visit &amp; Get 30s AI Call
            </button>
          </form>
        )}

        <div ref={endRef} />
      </div>

      {/* Starter Prompt Chips */}
      <div className="flex flex-wrap gap-1.5 border-t border-[#ece9fc] bg-white px-3 py-2">
        {STARTER_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              if (chip.toLowerCase().includes("visit")) {
                setBookingProp(null);
                setShowLeadForm(true);
              } else {
                sendMessage(chip);
              }
            }}
            className="rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-[10px] font-bold text-[#4338ca] transition hover:bg-[#5b45ff] hover:text-white"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[#e3deff] bg-white px-3 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask budget, city or 3 BHK..."
          className="flex-1 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-xs font-medium text-[#151236] outline-none focus:border-[#5b45ff]"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
