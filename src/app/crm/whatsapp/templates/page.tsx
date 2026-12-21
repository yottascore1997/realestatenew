"use client";

import { useEffect, useState } from "react";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { TEMPLATE_STATUS_LABELS } from "@/lib/whatsapp/constants";
import { MessagePreview } from "@/components/whatsapp/message-preview";

interface Template {
  id: string;
  name: string;
  metaName: string | null;
  body: string;
  header: string | null;
  footer: string | null;
  status: string;
  category: string;
}

export default function WhatsAppTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [preview, setPreview] = useState<Template | null>(null);
  const [form, setForm] = useState({
    name: "",
    metaName: "",
    body: `Hi {{name}},

New launch at {{project}} in {{location}}!

🏡 Premium 2 & 3 BHK
📍 Excellent connectivity
💰 Limited period offer

Reply YES for site visit.

— Team Triyards`,
    header: "",
    footer: "Reply STOP to opt out",
    status: "DRAFT",
  });

  const load = () =>
    fetch("/api/whatsapp/templates")
      .then((r) => r.json())
      .then((d) => setTemplates(Array.isArray(d) ? d : []));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    await fetch("/api/whatsapp/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[#151236]">Message Templates</h3>
          <p className="text-xs font-medium text-[#5f5d7a]">
            Reusable WhatsApp templates — syncs automatically with Meta approval
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/20 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Template
        </Button>
      </div>

      {showForm && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
            <Input
              placeholder="Template name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              placeholder="Meta template name (optional)"
              value={form.metaName}
              onChange={(e) => setForm({ ...form, metaName: e.target.value })}
            />
            <Input
              placeholder="Header (optional)"
              value={form.header}
              onChange={(e) => setForm({ ...form, header: e.target.value })}
            />
            <Textarea
              rows={10}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
            />
            <Input
              placeholder="Footer"
              value={form.footer}
              onChange={(e) => setForm({ ...form, footer: e.target.value })}
            />
            <div className="flex gap-2">
              <Button
                onClick={save}
                className="bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white"
              >
                Save Template
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
            <MessagePreview body={form.body} header={form.header} footer={form.footer} />
          </div>
        </div>
      )}

      {templates.length === 0 ? (
        <div className="rounded-2xl border border-[#e3deff] bg-white py-16 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d9d2ff] bg-[#f3f1ff] text-[#5b45ff]">
            <FileText className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-[#151236]">No templates saved yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPreview(t)}
              className="rounded-2xl border border-[#e3deff] bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#5b45ff] hover:shadow-md"
            >
              <div className="mb-2.5 flex items-start justify-between gap-2">
                <h4 className="font-extrabold text-[#151236]">{t.name}</h4>
                <Badge variant={t.status === "APPROVED" ? "success" : "warning"}>
                  {TEMPLATE_STATUS_LABELS[t.status] ?? t.status}
                </Badge>
              </div>
              <p className="line-clamp-4 text-xs leading-relaxed text-[#5f5d7a]">{t.body}</p>
            </button>
          ))}
        </div>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151236]/60 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#e3deff] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="mb-4 text-base font-extrabold text-[#151236]">{preview.name}</h4>
            <MessagePreview
              body={preview.body}
              header={preview.header ?? undefined}
              footer={preview.footer ?? undefined}
            />
            <Button className="mt-4 w-full" variant="outline" onClick={() => setPreview(null)}>
              Close Preview
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
