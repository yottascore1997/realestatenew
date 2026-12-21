"use client";

import React, { useState } from "react";
import { X, CheckCircle2, ShieldCheck } from "lucide-react";

interface SiteVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProperty?: string;
}

export function SiteVisitModal({ isOpen, onClose, defaultProperty = "The Lumina Skyvillas" }: SiteVisitModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    property: defaultProperty,
    date: "",
    timeSlot: "Morning (10:00 AM - 1:00 PM)",
    chauffeurRequired: true,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] text-white shadow-2xl z-10 my-8">
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-300" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="p-8 sm:p-10 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-400 font-medium">
              Reservation Confirmed
            </p>
            <h3 className="mt-2 font-serif text-2xl sm:text-3xl text-white">
              Private Tour Scheduled
            </h3>
            <p className="mt-3 text-sm text-white/70 max-w-md mx-auto leading-relaxed">
              Thank you, <span className="text-white font-medium">{formData.name}</span>. A Senior Portfolio Director has been assigned to host your private preview of{" "}
              <span className="text-amber-300 font-medium">{formData.property}</span>.
            </p>

            <div className="mt-6 rounded-xl bg-white/[0.04] p-4 border border-white/5 text-left text-xs space-y-2">
              <div className="flex justify-between text-white/60">
                <span>Reference ID</span>
                <span className="font-mono text-white">TY-PRV-9421</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Assigned Director</span>
                <span className="text-white font-medium">Rajesh Varma (Principal Partner)</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Private Chauffeur</span>
                <span className="text-emerald-400 font-medium">
                  {formData.chauffeurRequired ? "Complimentary Mercedes S-Class Reserved" : "Self-Drive Arranged"}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="https://wa.me/919876543210?text=Hello%20Triyards%20Realty,%20I%20would%20like%20to%20confirm%20my%20site%20visit%20reservation."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-emerald-500 transition-colors"
              >
                Instant WhatsApp Confirmation
              </a>
              <button
                onClick={handleReset}
                className="rounded-full border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-400">
                Triyards Private Client Services
              </span>
              <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl text-white">
                Schedule a Private Site Visit
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-white/60">
                Experience curated residences with a Senior Advisor. Private chauffeured visits available upon request.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Singhania"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                    Phone / Mobile *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                    Preferred Property / Enclave
                  </label>
                  <input
                    type="text"
                    value={formData.property}
                    onChange={(e) => setFormData({ ...formData, property: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5">
                  Convenient Time Window
                </label>
                <select
                  value={formData.timeSlot}
                  onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#141a23] px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  <option value="Morning (10:00 AM - 1:00 PM)">Morning (10:00 AM - 1:00 PM)</option>
                  <option value="Afternoon (1:00 PM - 4:00 PM)">Afternoon (1:00 PM - 4:00 PM)</option>
                  <option value="Sunset Hour (4:30 PM - 7:00 PM)">Sunset Hour (4:30 PM - 7:00 PM) - Recommended</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="checkbox"
                  id="chauffeur"
                  checked={formData.chauffeurRequired}
                  onChange={(e) => setFormData({ ...formData, chauffeurRequired: e.target.checked })}
                  className="h-4 w-4 rounded border-white/30 bg-white/10 text-amber-500 focus:ring-amber-400"
                />
                <label htmlFor="chauffeur" className="text-xs text-white/80 cursor-pointer select-none">
                  Request complimentary luxury chauffeur pickup & drop-off
                </label>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black hover:opacity-95 transition-opacity shadow-lg shadow-amber-500/20"
                >
                  Confirm Private Reservation
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-white/40">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-400/80" />
                <span>Confidentiality Guaranteed • Zero Spam • Strict HNI Protocol</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
