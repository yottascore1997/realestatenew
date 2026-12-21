"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Play, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CAMPAIGN_STATUS_LABELS, pct } from "@/lib/whatsapp/constants";

interface Campaign {
  id: string;
  name: string;
  status: string;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  templateName: string | null;
  createdAt: string;
}

export default function WhatsAppCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<string | null>(null);

  const load = () => {
    fetch("/api/whatsapp/campaigns")
      .then((r) => r.json())
      .then((d) => setCampaigns(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const resumeSend = async (id: string) => {
    setSending(id);
    await fetch(`/api/whatsapp/campaigns/${id}`, { method: "POST" });
    load();
    setSending(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[#151236]">Campaign History</h3>
          <p className="text-xs font-medium text-[#5f5d7a]">
            Bulk WhatsApp blast delivery &amp; read rate tracking
          </p>
        </div>
        <Link
          href="/crm/whatsapp/campaigns/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Campaign
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-xs font-bold text-[#5f5d7a]">
            Loading campaigns...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d9d2ff] bg-[#f3f1ff] text-[#5b45ff]">
              <Send className="h-5 w-5" />
            </div>
            <p className="text-sm font-bold text-[#151236]">No campaigns yet</p>
            <Link
              href="/crm/whatsapp/campaigns/new"
              className="mt-1 inline-block text-xs font-extrabold text-[#5b45ff] underline"
            >
              Create your first blast
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-[#e3deff] bg-[#f8f7ff] text-[11px] font-extrabold uppercase tracking-wider text-[#4f4b6e]">
                <tr>
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Recipients</th>
                  <th className="px-5 py-3">Sent</th>
                  <th className="px-5 py-3">Delivered</th>
                  <th className="px-5 py-3">Read</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t border-[#f0edff] transition hover:bg-[#f8f7ff]"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#151236]">{c.name}</p>
                      {c.templateName && (
                        <p className="text-xs font-medium text-[#5f5d7a]">{c.templateName}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#5f5d7a]">
                      {new Date(c.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#151236] tabular-nums">
                      {c.totalRecipients}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#151236] tabular-nums">
                      {c.sentCount}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-emerald-700 tabular-nums">
                      {pct(c.deliveredCount, c.sentCount || c.totalRecipients)}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#5b45ff] tabular-nums">
                      {pct(c.readCount, c.sentCount || c.totalRecipients)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          c.status === "COMPLETED"
                            ? "success"
                            : c.status === "FAILED"
                              ? "danger"
                              : "info"
                        }
                      >
                        {CAMPAIGN_STATUS_LABELS[c.status] ?? c.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {["DRAFT", "SENDING", "SCHEDULED"].includes(c.status) && (
                        <button
                          type="button"
                          disabled={sending === c.id}
                          onClick={() => resumeSend(c.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#f3f1ff] px-2.5 py-1 text-xs font-extrabold text-[#5b45ff] transition hover:bg-[#5b45ff] hover:text-white disabled:opacity-50"
                        >
                          <Play className="h-3 w-3" /> {sending === c.id ? "Sending..." : "Send"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
