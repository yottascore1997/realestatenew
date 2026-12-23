"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Plus, Loader2, ArrowUpRight } from "lucide-react";
import { LEAD_SOURCES, LEAD_TEMPERATURES } from "@/lib/leads/constants";
import type { Lead } from "@/lib/leads/types";
import { cn } from "@/lib/utils";

type QuickAddLeadModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (lead: Lead) => void;
};

export function QuickAddLeadModal({ open, onClose, onCreated }: QuickAddLeadModalProps) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [bhk, setBhk] = useState("");
  const [temperature, setTemperature] = useState("WARM");
  const [source, setSource] = useState("CALL");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const reset = () => {
    setFullName("");
    setMobile("");
    setCity("");
    setBudget("");
    setBhk("");
    setTemperature("WARM");
    setSource("CALL");
    setNotes("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobile.trim()) {
      setError("Name and Mobile number are required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          city: city.trim() || null,
          preferredLocation: city.trim() || null,
          budget: budget.trim() || null,
          bhk: bhk.trim() || null,
          temperature,
          source,
          notes: notes.trim() || null,
        }),
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not create lead");
      }

      const created: Lead = await res.json();
      reset();
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save lead");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-[#151236]/55 backdrop-blur-[2px] sm:items-center sm:p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="fixed inset-0 cursor-default"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#d9d2ff] bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* Pinned Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#f0edff] px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              5-Second Capture
            </p>
            <h2 className="text-base font-extrabold text-[#151236] sm:text-xl">
              Quick Add Lead
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#5f5d7a] hover:bg-[#f3f1ff] hover:text-[#151236]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body (min-h-0 fixes flex shrink on mobile Safari/Chrome) */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-3 sm:space-y-3 sm:px-5 sm:py-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <div>
              <label className="text-xs font-bold text-[#151236]">Buyer Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Amit Verma"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-sm font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white sm:h-10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#151236]">Mobile *</label>
              <input
                required
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-sm font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white sm:h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            <div>
              <label className="text-xs font-bold text-[#5f5d7a]">City / Area</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Nagpur"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#5f5d7a]">Budget</label>
              <input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. ₹75 L"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="text-xs font-bold text-[#5f5d7a]">Requirement</label>
              <input
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                placeholder="e.g. 2 BHK Flat"
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-semibold text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <div>
              <label className="text-xs font-bold text-[#5f5d7a]">Intent</label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {LEAD_TEMPERATURES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTemperature(t.key)}
                    className={cn(
                      "rounded-xl border py-1.5 text-[11px] font-extrabold transition sm:py-2",
                      temperature === t.key
                        ? "border-[#5b45ff] bg-[#f3f1ff] text-[#4338ca]"
                        : "border-[#e3deff] bg-white text-[#5f5d7a]"
                    )}
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[#5f5d7a]">Lead Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-bold text-[#151236] outline-none focus:border-[#5b45ff]"
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#5f5d7a]">Quick Remark (Optional)</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Wants Sunday site visit, loan pre-approved..."
              className="mt-1 h-9 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3 text-xs font-medium text-[#151236] outline-none focus:border-[#5b45ff] focus:bg-white"
            />
          </div>
        </div>

        {/* Always-Visible Pinned Submit Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#f0edff] bg-[#faf9ff] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
          <Link
            href="/crm/leads/new"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5f5d7a] hover:text-[#5b45ff] sm:text-xs"
          >
            Full Form <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#5f5d7a] hover:text-[#151236]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110 disabled:opacity-60 sm:px-5"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-4 w-4" />}
              {saving ? "Saving..." : "Save Lead"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
