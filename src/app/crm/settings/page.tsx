import Link from "next/link";
import { Settings, Bot, MessageCircle, ArrowUpRight, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
            <Settings className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              Workspace Config
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-[#151236] sm:text-2xl">
              CRM <span className="text-[#5b45ff]">Settings</span>
            </h1>
            <p className="text-xs font-medium text-[#5f5d7a]">Manage company profile, AI brains &amp; WhatsApp connections</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/crm/ai-agents"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3.5 py-2 text-xs font-bold text-[#4338ca] hover:bg-[#e7e2ff]"
          >
            <Bot className="h-3.5 w-3.5" /> AI Keys <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/crm/whatsapp/settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-white px-3.5 py-2 text-xs font-bold text-[#151236] hover:border-[#5b45ff]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> WhatsApp API
          </Link>
        </div>
      </div>

      <Card>
        <h3 className="mb-4 text-base font-extrabold text-[#151236]">Company Profile</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="Company Name" defaultValue="Triyards Residences CRM" />
          <Input label="Support Email" defaultValue="info@triyards.com" />
          <Input label="Primary Phone" defaultValue="+91 78873 77880" />
          <Input label="Office Address" defaultValue="Mumbai & Nagpur, India" />
        </div>
        <Button className="mt-5">
          <Save className="h-4 w-4" /> Save Changes
        </Button>
      </Card>
    </div>
  );
}
