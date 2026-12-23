"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Send,
  Loader2,
  Check,
  ArrowUpRight,
  Radio,
  Phone,
  MessageCircle,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  LeadDraftPayload,
  VoiceAgentResult,
  VoiceCardItem,
  VoiceMetricPill,
} from "@/lib/ai/crm-voice-tools";

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  metrics?: VoiceMetricPill[];
  cards?: VoiceCardItem[];
}

const QUICK_PROMPTS = [
  "Aaj ka kya scene hai?",
  "Finance & expenses batao",
  "Nagpur properties dikhao",
  "Team performance dikhao",
  "Properties page kholo",
];

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function playActivationBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.17);
  } catch {
    // Ignore audio context restrictions
  }
}

export function HeyCrmAssistant() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [wakeMode, setWakeMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [lang, setLang] = useState<"en-IN" | "hi-IN">("en-IN");

  const [inputText, setInputText] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingLead, setSavingLead] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draftLead, setDraftLead] = useState<LeadDraftPayload | null>(null);
  const [contextLead, setContextLead] = useState<{ id: string; fullName: string } | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const wakeActiveRef = useRef(false);
  const capturedAfterWakeRef = useRef(false);
  const sendCommandRef = useRef<(cmd: string) => void>(() => {});

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechCtor()));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns, draftLead, loading]);

  const speak = useCallback(
    (text?: string) => {
      if (voiceMuted || !text || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = 1.03;
        window.speechSynthesis.speak(utter);
      } catch {
        // non-fatal
      }
    },
    [lang, voiceMuted]
  );

  const pushTurn = useCallback((turn: Omit<ChatTurn, "id">) => {
    setTurns((prev) => [...prev.slice(-14), { ...turn, id: `${Date.now()}-${Math.random()}` }]);
  }, []);

  const confirmAndSaveLead = useCallback(
    async (overrideDraft?: LeadDraftPayload) => {
      const target = overrideDraft ?? draftLead;
      if (!target) return;
      setSavingLead(true);
      try {
        const res = await fetch("/api/crm/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmCreateLead: target }),
        });
        const d = (await res.json()) as VoiceAgentResult & { error?: string };
        if (!res.ok) {
          const errMsg = d.error || "Lead save nahi ho paya.";
          pushTurn({ role: "assistant", text: errMsg });
          speak(errMsg);
          return;
        }
        setDraftLead(null);
        if (d.contextLead) setContextLead(d.contextLead);
        pushTurn({ role: "assistant", text: d.replyText, cards: d.cards });
        speak(d.speakText || d.replyText);
        window.dispatchEvent(new CustomEvent("crm:lead-created"));
      } catch {
        pushTurn({ role: "assistant", text: "Network error — please try again." });
      } finally {
        setSavingLead(false);
      }
    },
    [draftLead, pushTurn, speak]
  );

  const sendCommand = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      setInputText("");
      pushTurn({ role: "user", text: trimmed });

      if (
        draftLead &&
        /^(yes|haan|han|ok|okay|confirm|save|kar\s*do|theek\s*hai|done)\b/i.test(trimmed)
      ) {
        await confirmAndSaveLead();
        return;
      }

      setLoading(true);
      setMicError(null);
      try {
        const history = turns.slice(-6).map((t) => ({ role: t.role, text: t.text }));
        const res = await fetch("/api/crm/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: trimmed, history, contextLead }),
        });
        const d = (await res.json()) as VoiceAgentResult & { error?: string };
        if (!res.ok) {
          const errMsg = d.error || "Command process nahi ho paya.";
          pushTurn({ role: "assistant", text: errMsg });
          speak(errMsg);
          return;
        }

        if (typeof d.aiConfigured === "boolean") setAiConfigured(d.aiConfigured);
        if (d.contextLead) setContextLead(d.contextLead);
        setDraftLead(d.pendingCreateLead ?? null);

        pushTurn({
          role: "assistant",
          text: d.replyText,
          metrics: d.metrics,
          cards: d.cards,
        });
        speak(d.speakText || d.replyText);

        if (d.refreshLeads) {
          window.dispatchEvent(new CustomEvent("crm:lead-created"));
        }
        if (d.navigateTo) {
          router.push(d.navigateTo);
        }
      } catch {
        pushTurn({ role: "assistant", text: "CRM server se connect nahi ho paya." });
      } finally {
        setLoading(false);
      }
    },
    [confirmAndSaveLead, contextLead, draftLead, pushTurn, router, speak, turns]
  );

  useEffect(() => {
    sendCommandRef.current = sendCommand;
  }, [sendCommand]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setListening(false);
  }, []);

  const startCommandRecognition = useCallback(
    (continuousWake: boolean) => {
      const Ctor = getSpeechCtor();
      if (!Ctor) {
        setMicError("Voice mic Chrome/Edge browser mein best chalta hai — neeche type karein.");
        return;
      }

      stopRecognition();
      setMicError(null);

      const rec = new Ctor();
      rec.continuous = continuousWake;
      rec.interimResults = true;
      rec.lang = lang;

      rec.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const txt = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += `${txt} `;
          } else {
            interimChunk += txt;
          }
        }

        const combined = (finalChunk || interimChunk).trim();
        if (!combined) return;

        if (continuousWake) {
          const wakeRegex = /\b(hey\s*crm|he\s*crm|hey\s*siri|ok\s*crm)\b|हे\s*सीआरएम/i;
          if (wakeRegex.test(combined)) {
            if (!capturedAfterWakeRef.current) {
              capturedAfterWakeRef.current = true;
              playActivationBeep();
              setOpen(true);
            }
            const afterWake = combined.replace(wakeRegex, "").trim();
            setLiveTranscript(afterWake || "Sun raha hoon...");
            if (finalChunk.trim() && afterWake.length >= 3) {
              capturedAfterWakeRef.current = false;
              setLiveTranscript("");
              sendCommandRef.current(afterWake);
            }
          } else if (capturedAfterWakeRef.current) {
            setLiveTranscript(combined);
            if (finalChunk.trim()) {
              capturedAfterWakeRef.current = false;
              setLiveTranscript("");
              sendCommandRef.current(combined);
            }
          }
        } else {
          setLiveTranscript(combined);
          if (finalChunk.trim()) {
            const cleanCmd = finalChunk.trim();
            setLiveTranscript("");
            stopRecognition();
            sendCommandRef.current(cleanCmd);
          }
        }
      };

      rec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setMicError("Mic permission allow karein browser address bar se.");
          setWakeMode(false);
          wakeActiveRef.current = false;
        }
        setListening(false);
      };

      rec.onend = () => {
        setListening(false);
        if (continuousWake && wakeActiveRef.current) {
          setTimeout(() => {
            if (wakeActiveRef.current) {
              startCommandRecognition(true);
            }
          }, 250);
        }
      };

      recognitionRef.current = rec;
      try {
        rec.start();
        setListening(true);
      } catch {
        setListening(false);
      }
    },
    [lang, stopRecognition]
  );

  useEffect(() => {
    wakeActiveRef.current = wakeMode;
    if (wakeMode) {
      startCommandRecognition(true);
    } else if (!open) {
      stopRecognition();
    }
    return () => {
      if (!wakeActiveRef.current) {
        stopRecognition();
      }
    };
  }, [wakeMode, open, startCommandRecognition, stopRecognition]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.code === "Space") || (e.metaKey && e.key.toLowerCase() === "j")) {
        e.preventDefault();
        setOpen(true);
        playActivationBeep();
        if (getSpeechCtor()) {
          startCommandRecognition(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [startCommandRecognition]);

  const handleTapMic = () => {
    if (!open) setOpen(true);
    if (listening && !wakeMode) {
      stopRecognition();
      return;
    }
    playActivationBeep();
    startCommandRecognition(false);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-36 right-3 z-[60] flex max-h-[72dvh] w-[calc(100vw-24px)] max-w-[430px] flex-col overflow-hidden rounded-3xl border border-[#d9d2ff] bg-white shadow-2xl shadow-[#151236]/20 sm:right-6 lg:bottom-20 lg:max-h-[78dvh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#151236] via-[#261f66] to-[#4338ca] px-4 py-3 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-xl bg-white/15 backdrop-blur",
                    listening && "animate-pulse ring-2 ring-emerald-400"
                  )}
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-extrabold tracking-tight">Hey CRM</h3>
                    <span className="rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-emerald-300">
                      {aiConfigured ? "Smart AI" : "20+ Actions"}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-200">
                    {listening
                      ? wakeMode
                        ? 'Listening for "Hey CRM"...'
                        : "Boliye, main sun raha hoon..."
                      : "Leads, visits, finance, properties, navigation"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {turns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTurns([]);
                      setDraftLead(null);
                      setContextLead(null);
                    }}
                    title="Clear Chat"
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLang((l) => (l === "en-IN" ? "hi-IN" : "en-IN"))}
                  title="Switch Voice Language"
                  className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-extrabold text-white hover:bg-white/20"
                >
                  {lang === "en-IN" ? "Hinglish" : "हिंदी"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVoiceMuted((m) => !m);
                    if (typeof window !== "undefined" && "speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                  title={voiceMuted ? "Unmute" : "Mute"}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                >
                  {voiceMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (!wakeMode) stopRecognition();
                  }}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {speechSupported && (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-white/10 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-100">
                  <Radio className={cn("h-3.5 w-3.5", wakeMode ? "text-emerald-300" : "text-indigo-300")} />
                  Hands-Free &ldquo;Hey CRM&rdquo; Wake Mode
                </span>
                <button
                  type="button"
                  onClick={() => setWakeMode((v) => !v)}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition-colors",
                    wakeMode
                      ? "bg-emerald-400 text-[#151236]"
                      : "bg-white/15 text-white hover:bg-white/25"
                  )}
                >
                  {wakeMode ? "ON" : "OFF"}
                </button>
              </div>
            )}
          </div>

          {/* Active Context Pill & Optional Free Gemini Key Hint */}
          {(contextLead || aiConfigured === false) && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0edff] bg-[#faf9ff] px-3.5 py-1.5">
              {contextLead ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ede9fe] px-2.5 py-0.5 text-[10px] font-extrabold text-[#4338ca]">
                  Active Lead: {contextLead.fullName}
                  <button
                    type="button"
                    onClick={() => setContextLead(null)}
                    className="hover:text-[#151236]"
                    title="Clear active lead"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ) : (
                <span />
              )}
              {aiConfigured === false && (
                <Link
                  href="/crm/ai-agents"
                  className="text-[10px] font-bold text-[#5b45ff] hover:underline"
                >
                  Connect Free Gemini Key for full AI →
                </Link>
              )}
            </div>
          )}

          {/* Conversation Thread */}
          <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {micError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {micError}
              </div>
            )}

            {turns.length === 0 && !loading && (
              <div className="space-y-3">
                <p className="text-[11px] font-semibold text-[#5f5d7a]">
                  Ab aap poore CRM ko control kar sakte hain — kuch bhi bolein:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendCommand(q)}
                      className="rounded-full border border-[#e3deff] bg-[#f8f7ff] px-2.5 py-1 text-[11px] font-bold text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <div className="space-y-1 rounded-2xl border border-[#e3deff] bg-[#f8f7ff] p-3 text-[11px] text-[#5f5d7a]">
                  <p className="font-extrabold text-[#151236]">Try these commands:</p>
                  <p>• &ldquo;Mayur ka lead add karo, number 98..., Browsers mein interested hai&rdquo;</p>
                  <p>• &ldquo;Mayur ka follow-up kal 11 baje set karo&rdquo;</p>
                  <p>• &ldquo;Mayur ko Hot mark karo / Negotiation pe move karo&rdquo;</p>
                  <p>• &ldquo;Kal 4 baje Mayur ki site visit Royal Gardens mein book karo&rdquo;</p>
                  <p>• &ldquo;Mayur ke note mein likho client loan chahta hai&rdquo;</p>
                  <p>• &ldquo;Finance page kholo&rdquo; / &ldquo;Mayur ko AI call lagao&rdquo;</p>
                </div>
              </div>
            )}

            {turns.map((turn) => (
              <div
                key={turn.id}
                className={cn(
                  "space-y-2",
                  turn.role === "user" ? "flex justify-end" : ""
                )}
              >
                {turn.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#5b45ff] px-3.5 py-2 text-xs font-semibold text-white">
                    {turn.text}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="rounded-2xl rounded-tl-sm border border-[#e3deff] bg-[#f8f7ff] p-3 text-xs font-semibold leading-relaxed text-[#151236]">
                      {turn.text}
                    </div>

                    {turn.metrics && turn.metrics.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5">
                        {turn.metrics.map((m) => (
                          <div
                            key={m.label}
                            className="rounded-xl border border-[#e3deff] bg-white px-2.5 py-1.5"
                          >
                            <p className="text-[10px] font-bold uppercase text-[#5f5d7a]">{m.label}</p>
                            <p className="text-xs font-extrabold text-[#151236] tabular-nums">{m.value}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {turn.cards && turn.cards.length > 0 && (
                      <div className="space-y-1.5">
                        {turn.cards.map((c, idx) => (
                          <div
                            key={`${c.title}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#e3deff] bg-white px-3 py-2"
                          >
                            <Link
                              href={c.href || "/crm"}
                              className="min-w-0 flex-1 hover:text-[#5b45ff]"
                            >
                              <p className="truncate text-xs font-bold text-[#151236]">{c.title}</p>
                              {c.subtitle && (
                                <p className="truncate text-[11px] font-medium text-[#5f5d7a]">
                                  {c.subtitle}
                                </p>
                              )}
                            </Link>
                            <div className="flex shrink-0 items-center gap-1">
                              {c.tel && (
                                <a
                                  href={c.tel}
                                  title="Call"
                                  className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                                >
                                  <Phone className="h-3 w-3" />
                                </a>
                              )}
                              {c.whatsappUrl && (
                                <a
                                  href={c.whatsappUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="WhatsApp"
                                  className="grid h-7 w-7 place-items-center rounded-lg border border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                >
                                  <MessageCircle className="h-3 w-3" />
                                </a>
                              )}
                              {c.href && (
                                <Link
                                  href={c.href}
                                  className="grid h-7 w-7 place-items-center rounded-lg bg-[#f3f1ff] text-[#5b45ff] hover:bg-[#5b45ff] hover:text-white"
                                >
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {liveTranscript && (
              <div className="rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3 py-2 text-xs font-semibold italic text-[#4338ca]">
                &ldquo;{liveTranscript}&rdquo;
              </div>
            )}

            {loading && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2.5 text-xs font-bold text-[#5b45ff]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Execute kar raha hoon...
              </div>
            )}

            {draftLead && (
              <div className="space-y-2 rounded-2xl border border-[#5b45ff]/40 bg-white p-3 shadow-sm">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
                  Verify &amp; Save Lead
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draftLead.fullName}
                    onChange={(e) =>
                      setDraftLead((d) => (d ? { ...d, fullName: e.target.value } : d))
                    }
                    placeholder="Buyer Name *"
                    className="rounded-lg border border-[#e3deff] px-2.5 py-1.5 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={draftLead.mobile}
                    onChange={(e) =>
                      setDraftLead((d) => (d ? { ...d, mobile: e.target.value } : d))
                    }
                    placeholder="Mobile Number *"
                    className="rounded-lg border border-[#e3deff] px-2.5 py-1.5 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draftLead.trackingProject ?? ""}
                    onChange={(e) =>
                      setDraftLead((d) => (d ? { ...d, trackingProject: e.target.value } : d))
                    }
                    placeholder="Project / Interest"
                    className="rounded-lg border border-[#e3deff] px-2.5 py-1.5 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={draftLead.budget ?? ""}
                    onChange={(e) =>
                      setDraftLead((d) => (d ? { ...d, budget: e.target.value } : d))
                    }
                    placeholder="Budget"
                    className="rounded-lg border border-[#e3deff] px-2.5 py-1.5 text-xs font-semibold text-[#151236] focus:border-[#5b45ff] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingLead}
                    onClick={() => confirmAndSaveLead()}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] py-2 text-xs font-extrabold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                  >
                    {savingLead ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Confirm &amp; Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftLead(null)}
                    className="rounded-xl border border-[#e3deff] px-3 py-2 text-xs font-bold text-[#5f5d7a] hover:bg-[#f8f7ff]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar + Mic */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCommand(inputText);
            }}
            className="flex items-center gap-2 border-t border-[#e3deff] bg-[#f8f7ff] px-3 py-2.5"
          >
            <button
              type="button"
              onClick={handleTapMic}
              title={listening ? "Stop Mic" : "Tap to Speak"}
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all",
                listening
                  ? "animate-pulse bg-rose-500 text-white shadow-md shadow-rose-500/30"
                  : "bg-[#5b45ff] text-white hover:bg-[#4338ca]"
              )}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Kuch bhi bolein ya type karein..."
              className="w-full rounded-xl border border-[#e3deff] bg-white px-3 py-2 text-xs font-semibold text-[#151236] placeholder-[#9490ad] focus:border-[#5b45ff] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#151236] text-white hover:bg-[#5b45ff] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Siri-Style Orb Button */}
      <button
        type="button"
        onClick={() => {
          if (!open) {
            setOpen(true);
          } else {
            handleTapMic();
          }
        }}
        title="Hey CRM Voice Assistant (Ctrl+Space)"
        className={cn(
          "fixed bottom-20 right-3 z-50 flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold shadow-xl transition-all sm:right-6 lg:bottom-5 lg:px-4 lg:py-2.5",
          listening
            ? "border-emerald-300 bg-gradient-to-r from-[#5b45ff] to-emerald-500 text-white ring-4 ring-emerald-400/30"
            : "border-[#d9d2ff] bg-gradient-to-r from-[#151236] via-[#2b2272] to-[#5b45ff] text-white hover:scale-[1.03]"
        )}
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
          <Mic className="h-3.5 w-3.5" />
          {(listening || wakeMode) && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#151236]" />
          )}
        </span>
        <span>{listening ? "Listening..." : "Hey CRM"}</span>
      </button>
    </>
  );
}
