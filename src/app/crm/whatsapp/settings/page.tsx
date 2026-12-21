"use client";

import { useEffect, useState } from "react";
import { Save, Wifi, WifiOff, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WHATSAPP_PROVIDERS } from "@/lib/whatsapp/constants";

interface Settings {
  id: string;
  provider: string;
  apiToken: string | null;
  phoneNumberId: string | null;
  businessAccountId: string | null;
  webhookVerifyToken: string | null;
  creditsTotal: number;
  creditsUsed: number;
  isConnected: boolean;
}

export default function WhatsAppSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [form, setForm] = useState({
    provider: "NONE",
    apiToken: "",
    phoneNumberId: "",
    businessAccountId: "",
    webhookVerifyToken: "",
    creditsTotal: 20000,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/whatsapp/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d);
        setForm({
          provider: d.provider ?? "NONE",
          apiToken: d.apiToken ?? "",
          phoneNumberId: d.phoneNumberId ?? "",
          businessAccountId: d.businessAccountId ?? "",
          webhookVerifyToken: d.webhookVerifyToken ?? "",
          creditsTotal: d.creditsTotal ?? 20000,
        });
      });
  }, []);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/whatsapp/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    setSettings(d);
    setSaving(false);
    setSaved(true);
  };

  if (!settings) {
    return (
      <div className="py-16 text-center text-xs font-bold text-[#5f5d7a]">
        Loading settings...
      </div>
    );
  }

  const demoMode = form.provider === "NONE" || !settings.isConnected;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[#151236]">API &amp; Provider Settings</h3>
          <p className="text-xs font-medium text-[#5f5d7a]">
            Connect Meta Cloud API, Interakt, WATI, Gupshup, or run in safe Simulation Mode
          </p>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold ${
            demoMode
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {demoMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
          {demoMode ? "Simulation Mode" : "Live Connected"}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
          <h4 className="text-sm font-extrabold text-[#151236]">Choose WhatsApp Provider</h4>
          <div className="space-y-2.5">
            {WHATSAPP_PROVIDERS.map((p) => (
              <label
                key={p.key}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  form.provider === p.key
                    ? "border-[#5b45ff] bg-[#f3f1ff]"
                    : "border-[#e3deff] bg-[#f8f7ff] hover:border-[#c7beff]"
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  value={p.key}
                  checked={form.provider === p.key}
                  onChange={() => setForm({ ...form, provider: p.key })}
                  className="mt-1 accent-[#5b45ff]"
                />
                <div>
                  <p className="text-sm font-bold text-[#151236]">{p.label}</p>
                  <p className="text-xs font-medium text-[#5f5d7a]">{p.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
          <div>
            <h4 className="text-sm font-extrabold text-[#151236]">API Credentials</h4>
            <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
              Add your live token anytime when switching from simulation to production.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#151236]">
              API Token / Access Token
            </label>
            <Input
              type="password"
              placeholder="Masked after saving"
              value={form.apiToken}
              onChange={(e) => setForm({ ...form, apiToken: e.target.value })}
              disabled={form.provider === "NONE"}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#151236]">Phone Number ID</label>
            <Input
              value={form.phoneNumberId}
              onChange={(e) => setForm({ ...form, phoneNumberId: e.target.value })}
              disabled={form.provider === "NONE"}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#151236]">
              Business Account ID
            </label>
            <Input
              value={form.businessAccountId}
              onChange={(e) => setForm({ ...form, businessAccountId: e.target.value })}
              disabled={form.provider === "NONE"}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#151236]">
              Webhook Verify Token
            </label>
            <Input
              value={form.webhookVerifyToken}
              onChange={(e) => setForm({ ...form, webhookVerifyToken: e.target.value })}
              disabled={form.provider === "NONE"}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#151236]">
              Monthly Credits Limit
            </label>
            <Input
              type="number"
              value={form.creditsTotal}
              onChange={(e) =>
                setForm({ ...form, creditsTotal: parseInt(e.target.value, 10) || 0 })
              }
            />
          </div>
          <Button
            onClick={save}
            disabled={saving}
            className="w-full bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/20 hover:brightness-110"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Provider Settings"}
          </Button>
          {saved && (
            <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Settings saved successfully!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
