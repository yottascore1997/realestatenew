"use client";

import { useEffect, useState } from "react";
import { KeyRound, Save, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function AiSettingsTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [llmProvider, setLlmProvider] = useState("AUTO");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [chatbotEnabled, setChatbotEnabled] = useState(true);

  const [voiceProvider, setVoiceProvider] = useState("SIMULATOR");
  const [voiceApiKey, setVoiceApiKey] = useState("");
  const [voiceAgentId, setVoiceAgentId] = useState("");
  const [voiceFromNumber, setVoiceFromNumber] = useState("");
  const [autoCallNewLead, setAutoCallNewLead] = useState(true);

  const [metaAccessToken, setMetaAccessToken] = useState("");
  const [metaAdAccountId, setMetaAdAccountId] = useState("");
  const [instagramAccountId, setInstagramAccountId] = useState("");
  const [metaWebhookSecret, setMetaWebhookSecret] = useState("");

  useEffect(() => {
    fetch("/api/ai/settings")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) {
          setLlmProvider(d.llmProvider || "AUTO");
          setOpenaiApiKey(d.openaiKeyMasked || "");
          setGeminiApiKey(d.geminiKeyMasked || "");
          setChatbotEnabled(Boolean(d.chatbotEnabled));

          setVoiceProvider(d.voiceProvider || "SIMULATOR");
          setVoiceApiKey(d.voiceKeyMasked || "");
          setVoiceAgentId(d.voiceAgentId || "");
          setVoiceFromNumber(d.voiceFromNumber || "");
          setAutoCallNewLead(Boolean(d.autoCallNewLead));

          setMetaAccessToken(d.metaTokenMasked || "");
          setMetaAdAccountId(d.metaAdAccountId || "");
          setInstagramAccountId(d.instagramAccountId || "");
          setMetaWebhookSecret(d.metaWebhookSecret || "");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/ai/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          llmProvider,
          openaiApiKey,
          geminiApiKey,
          chatbotEnabled,
          voiceProvider,
          voiceApiKey,
          voiceAgentId,
          voiceFromNumber,
          autoCallNewLead,
          metaAccessToken,
          metaAdAccountId,
          instagramAccountId,
          metaWebhookSecret,
        }),
      });
      if (res.ok) {
        setSavedMsg("API keys & automation rules saved! Live providers will activate automatically.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="crm-card border-[#e3deff] bg-white">
        <p className="text-sm font-semibold text-[#5f5d7a]">Loading AI provider configuration...</p>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-[#d9d2ff] bg-[#f8f7ff] p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#5b45ff]" />
        <div className="text-xs leading-relaxed text-[#151236]">
          <p className="font-extrabold">Zero-Key Smart Fallback Already Active</p>
          <p className="mt-0.5 font-medium text-[#5f5d7a]">
            Aap bina kisi API key ke bhi sabhi 4 agents test aur demo kar sakte hain. Jaise hi aap OpenAI/Gemini, Bolna/Vapi, ya Meta Graph Token yahan save karenge, system automatically live external APIs par switch ho jayega.
          </p>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* LLM Settings */}
        <Card className="crm-card border-[#e3deff] bg-white">
          <CardHeader className="mb-3">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
              <KeyRound className="h-4 w-4 text-[#5b45ff]" /> 1. LLM &amp; Website Chatbot
            </CardTitle>
          </CardHeader>
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Preferred AI Brain</label>
              <select
                value={llmProvider}
                onChange={(e) => setLlmProvider(e.target.value)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              >
                <option value="AUTO">Auto (OpenAI → Gemini → Smart Fallback)</option>
                <option value="OPENAI">OpenAI (gpt-4o-mini)</option>
                <option value="GEMINI">Google Gemini (gemini-2.0-flash)</option>
                <option value="SMART_FALLBACK">Built-in Smart Fallback Only (₹0)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">OpenAI API Key</label>
              <input
                type="password"
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Gemini API Key</label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIza..."
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <label className="flex items-center gap-2 pt-1 font-bold text-[#151236]">
              <input
                type="checkbox"
                checked={chatbotEnabled}
                onChange={(e) => setChatbotEnabled(e.target.checked)}
              />
              Enable 24/7 Website AI Concierge
            </label>
          </div>
        </Card>

        {/* Voice AI Calling Settings */}
        <Card className="crm-card border-[#e3deff] bg-white">
          <CardHeader className="mb-3">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
              <KeyRound className="h-4 w-4 text-[#5b45ff]" /> 2. AI Calling (30s Trigger)
            </CardTitle>
          </CardHeader>
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Voice Stack Provider</label>
              <select
                value={voiceProvider}
                onChange={(e) => setVoiceProvider(e.target.value)}
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              >
                <option value="SIMULATOR">CRM Simulator (Test Mode)</option>
                <option value="BOLNA">Bolna.ai (Indian Hinglish Voice)</option>
                <option value="VAPI">Vapi.ai</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Voice API Key</label>
              <input
                type="password"
                value={voiceApiKey}
                onChange={(e) => setVoiceApiKey(e.target.value)}
                placeholder="bn-... / vapi-..."
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Agent / Assistant ID</label>
              <input
                type="text"
                value={voiceAgentId}
                onChange={(e) => setVoiceAgentId(e.target.value)}
                placeholder="Agent UUID"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Caller ID (+91 Exotel/Twilio)</label>
              <input
                type="text"
                value={voiceFromNumber}
                onChange={(e) => setVoiceFromNumber(e.target.value)}
                placeholder="+91XXXXXXXXXX"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <label className="flex items-center gap-2 pt-1 font-bold text-[#151236]">
              <input
                type="checkbox"
                checked={autoCallNewLead}
                onChange={(e) => setAutoCallNewLead(e.target.checked)}
              />
              Auto-Call every new lead in 30s
            </label>
          </div>
        </Card>

        {/* Meta & Social Settings */}
        <Card className="crm-card border-[#e3deff] bg-white">
          <CardHeader className="mb-3">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
              <KeyRound className="h-4 w-4 text-[#5b45ff]" /> 3. Meta Ads &amp; Instagram
            </CardTitle>
          </CardHeader>
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Meta System User Token</label>
              <input
                type="password"
                value={metaAccessToken}
                onChange={(e) => setMetaAccessToken(e.target.value)}
                placeholder="EAAG..."
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Ad Account ID</label>
              <input
                type="text"
                value={metaAdAccountId}
                onChange={(e) => setMetaAdAccountId(e.target.value)}
                placeholder="act_1234567890"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Instagram Business Account ID</label>
              <input
                type="text"
                value={instagramAccountId}
                onChange={(e) => setInstagramAccountId(e.target.value)}
                placeholder="178414..."
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#151236]">Webhook Verify Token</label>
              <input
                type="text"
                value={metaWebhookSecret}
                onChange={(e) => setMetaWebhookSecret(e.target.value)}
                placeholder="triyards_meta_verify_2026"
                className="w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 py-2 text-[#151236] outline-none"
              />
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-6 py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save AI Suite Configuration
        </button>
      </div>
    </form>
  );
}
