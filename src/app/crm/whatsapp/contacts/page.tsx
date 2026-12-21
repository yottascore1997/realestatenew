"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Users, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Contact {
  id: string;
  fullName: string;
  phone: string;
  city: string | null;
  status: string;
  source: string;
  temperature: string;
}

export default function WhatsAppContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [cities, setCities] = useState<{ city: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (city) params.set("city", city);
    setLoading(true);
    fetch(`/api/whatsapp/contacts?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setContacts(d.contacts ?? []);
        setTotal(d.total ?? 0);
        setCities(d.cities ?? []);
      })
      .finally(() => setLoading(false));
  }, [search, city]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[#151236]">Synced Contacts</h3>
          <p className="text-xs font-medium text-[#5f5d7a]">
            <span className="font-bold text-[#5b45ff] tabular-nums">
              {total.toLocaleString("en-IN")}
            </span>{" "}
            CRM leads automatically synced for WhatsApp outreach
          </p>
        </div>
        <Link
          href="/crm/whatsapp/campaigns/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
        >
          <Send className="h-3.5 w-3.5" /> Broadcast Now
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#e3deff] bg-white p-3.5 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b45ff]" />
          <input
            placeholder="Search name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] pl-10 pr-4 text-xs font-medium text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
          />
        </div>
        <select
          className="h-10 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff]"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city} ({c.count})
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-xs font-bold text-[#5f5d7a]">
            Loading contacts...
          </div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-[#5f5d7a]">
            <Users className="mb-3 h-10 w-10 text-[#d9d2ff]" />
            <p className="text-sm font-bold text-[#151236]">No contacts found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#e3deff] bg-[#f8f7ff] text-[11px] font-extrabold uppercase tracking-wider text-[#4f4b6e]">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">City</th>
                  <th className="px-5 py-3">Stage</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Intent</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t border-[#f0edff] transition hover:bg-[#f8f7ff]"
                  >
                    <td className="px-5 py-3 font-bold text-[#151236]">
                      <Link
                        href={`/crm/leads/${c.id}`}
                        className="transition hover:text-[#5b45ff] hover:underline"
                      >
                        {c.fullName}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-[#4f4b6e] tabular-nums">
                      {c.phone}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium text-[#5f5d7a]">
                      {c.city ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="info">{c.status.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-[#5f5d7a]">
                      {c.source.replace(/_/g, " ")}
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={
                          c.temperature === "HOT"
                            ? "danger"
                            : c.temperature === "WARM"
                              ? "warning"
                              : "default"
                        }
                      >
                        {c.temperature}
                      </Badge>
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
