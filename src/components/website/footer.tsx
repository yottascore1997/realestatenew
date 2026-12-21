import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { BRAND_PHONE, BRAND_EMAIL } from "@/lib/website/constants";
import { BrandLogo } from "@/components/website/brand-logo";
import { BrandWordmark } from "@/components/website/brand-wordmark";

const SOCIAL = ["Facebook", "Instagram", "LinkedIn", "YouTube"];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#110e2e] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7c5cff]/60 to-transparent" />
      <div className="pointer-events-none absolute -left-32 top-0 h-64 w-64 rounded-full bg-[#5b45ff]/12 blur-3xl" />

      <div className="relative w-full px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 sm:col-span-3 lg:col-span-2">
            <div className="mb-5">
              <BrandLogo href="/" height={56} variant="full" theme="light" showTagline={false} />
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-white/50">
              India&apos;s premium real estate platform — verified listings, trusted builders, zero brokerage.
            </p>
            <div className="mt-5 flex gap-2">
              {SOCIAL.map((label) => (
                <a key={label} href="#" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-xs font-bold text-white/60 ring-1 ring-white/10 transition-all hover:bg-[#5b45ff]/25 hover:text-[#c7bcff] hover:ring-[#7c5cff]/50">
                  {label.charAt(0)}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="website-badge-text mb-4 uppercase tracking-[0.18em] text-[#a998ff]">Company</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">About Us</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Careers</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Blog</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Press</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="website-badge-text mb-4 uppercase tracking-[0.18em] text-[#a998ff]">Properties</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link href="/properties" className="transition-colors hover:text-[#c7bcff]">Buy</Link></li>
              <li><Link href="/projects" className="transition-colors hover:text-[#c7bcff]">New Projects</Link></li>
              <li><Link href="/properties" className="transition-colors hover:text-[#c7bcff]">Commercial</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="website-badge-text mb-4 uppercase tracking-[0.18em] text-[#a998ff]">Services</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Home Loans</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Legal Support</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Interiors</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#c7bcff]">Property Management</Link></li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h4 className="website-badge-text mb-4 uppercase tracking-[0.18em] text-[#a998ff]">Contact</h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-[#a998ff]" />{BRAND_PHONE}</li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-[#a998ff]" />{BRAND_EMAIL}</li>
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a998ff]" />Mumbai, Maharashtra, India</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/8 pt-6 text-center text-xs text-white/30">
          © 2026 <BrandWordmark theme="light" size="inherit" className="inline text-xs" />. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
