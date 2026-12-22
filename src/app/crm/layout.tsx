"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  Bot,
  IndianRupee,
  Menu,
} from "lucide-react";
import { Sidebar } from "@/components/crm/sidebar";
import { Header } from "@/components/crm/header";
import { HeyCrmAssistant } from "@/components/crm/hey-crm-assistant";
import { cn } from "@/lib/utils";

const MOBILE_NAV = [
  { href: "/crm", label: "Home", icon: LayoutDashboard, exact: true },
  { href: "/crm/leads", label: "Leads", icon: Users, exact: false },
  { href: "/crm/ai-agents", label: "AI Suite", icon: Bot, exact: false },
  { href: "/crm/finance", label: "Finance", icon: IndianRupee, exact: false },
];

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/crm/login";
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  if (isLogin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f3f1ff] font-sans text-[#151236] antialiased">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-col lg:ml-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-3.5 pb-24 sm:p-6 lg:pb-6">{children}</main>
      </div>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="Mobile CRM Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#e3deff] bg-white/95 px-1 py-1.5 backdrop-blur-xl shadow-[0_-8px_24px_rgba(21,18,54,0.08)] lg:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition-colors",
                active
                  ? "text-[#5b45ff]"
                  : "text-[#5f5d7a] hover:text-[#151236]"
              )}
            >
              <span
                className={cn(
                  "grid h-7 w-10 place-items-center rounded-full transition-colors",
                  active && "bg-[#ede9fe]"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold text-[#5f5d7a] hover:text-[#151236]"
        >
          <span className="grid h-7 w-10 place-items-center rounded-full">
            <Menu className="h-4 w-4" />
          </span>
          <span>More</span>
        </button>
      </nav>

      <HeyCrmAssistant />
    </div>
  );
}
