"use client";

import { useEffect, useState } from "react";
import { Contact, Mail, Phone, MessageSquare, Loader2, RefreshCw } from "lucide-react";
import { format } from "date-fns";

interface ContactRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  notes?: string | null;
  createdAt: string;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContactRecord | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/contacts")
      .then((r) => r.json())
      .then((data) => setContacts(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
            <Contact className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              CRM · Directory
            </span>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight text-[#151236] sm:text-2xl">
              Website <span className="text-[#5b45ff]">Contacts</span>
            </h1>
            <p className="text-xs font-medium text-[#5f5d7a]">
              <span className="font-bold text-[#151236] tabular-nums">{contacts.length}</span> verified enquiries synced from website
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-4 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
          <p className="mt-3 text-sm text-slate-500">Loading contacts...</p>
        </div>
      ) : contacts.length === 0 ? (
        <div className="crm-card rounded-2xl py-16 text-center">
          <Contact className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">No contacts yet</p>
          <p className="mt-1 text-xs text-slate-400">Website enquiry form submissions will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {contacts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c)}
              className="crm-card crm-card-hover rounded-2xl border border-slate-100 bg-white p-5 text-left transition-all hover:border-violet-200"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
                  {initials(c.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900 line-clamp-1">{c.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </p>
                  {c.phone && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Phone className="h-3 w-3 shrink-0" /> {c.phone}
                    </p>
                  )}
                  {c.company && (
                    <span className="mt-2 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      {c.company}
                    </span>
                  )}
                  <p className="mt-2 text-[10px] font-medium text-slate-400">
                    {format(new Date(c.createdAt), "dd MMM yyyy, hh:mm a")}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.name}</h3>
                <p className="text-xs text-slate-400">
                  {format(new Date(selected.createdAt), "dd MMM yyyy, hh:mm a")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-violet-500" /> {selected.email}
              </p>
              {selected.phone && (
                <p className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-4 w-4 text-violet-500" /> {selected.phone}
                </p>
              )}
              {selected.company && (
                <p className="flex items-center gap-2 text-slate-600">
                  <MessageSquare className="h-4 w-4 text-violet-500" /> {selected.company}
                </p>
              )}
            </div>
            {selected.notes && (
              <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Notes</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{selected.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
