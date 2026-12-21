import Link from "next/link";
import { ArrowRight, Bot } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const integrations = [
  { name: "4-Agent AI Brokerage Suite", desc: "OpenAI/Gemini, Bolna/Vapi Calling & Meta Graph API", connected: true, href: "/crm/ai-agents" },
  { name: "WhatsApp Business", desc: "Send messages & automated brochures to leads", connected: true, href: "/crm/whatsapp/settings" },
  { name: "Meta Lead Ads Webhook", desc: "Instant Facebook/Instagram form capture + 30s AI callback", connected: true, href: "/crm/ai-agents" },
  { name: "99acres", desc: "Sync property listings", connected: true, href: "/crm/properties" },
  { name: "MagicBricks", desc: "Import buyer leads from MagicBricks", connected: false, href: "/crm/ai-agents" },
  { name: "Zapier / Custom Webhooks", desc: "Connect external automation workflows", connected: false, href: "/crm/ai-agents" },
];

export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#151236]">Integrations</h2>
          <p className="text-sm font-medium text-[#5f5d7a]">
            Connect AI brains, voice telephony, Meta Ads &amp; property portals
          </p>
        </div>
        <Link
          href="/crm/ai-agents"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md"
        >
          <Bot className="h-4 w-4" /> Configure AI Keys <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {integrations.map((item) => (
          <Card key={item.name} className="crm-card flex items-center justify-between border-[#e3deff] bg-white">
            <div>
              <p className="font-bold text-[#151236]">{item.name}</p>
              <p className="text-sm text-[#5f5d7a]">{item.desc}</p>
            </div>
            <div className="flex items-center gap-2">
              {item.connected ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Link href={item.href}>
                  <Button variant="outline" size="sm">Configure</Button>
                </Link>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
