import Link from "next/link";
import { Bot, Megaphone, Video, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function MarketingPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#151236]">Marketing &amp; Growth Automation</h2>
          <p className="text-sm font-medium text-[#5f5d7a]">
            Managed by your Meta Ads AI Agent &amp; Social Media Reel Studio
          </p>
        </div>
        <Link
          href="/crm/ai-agents"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md"
        >
          <Bot className="h-4 w-4" /> Open AI Growth Suite <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="crm-card border-[#e3deff] bg-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Megaphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-extrabold text-[#151236]">Meta Ads Agent (Housing Category)</h3>
              <p className="text-xs font-medium text-[#5f5d7a]">
                Auto ad copy, morning CPL verdict &amp; instant lead webhook capture
              </p>
            </div>
          </div>
          <Link
            href="/crm/ai-agents"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5b45ff] hover:underline"
          >
            Manage Meta Campaigns <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="crm-card border-[#e3deff] bg-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Video className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-extrabold text-[#151236]">Social Media Reel Director</h3>
              <p className="text-xs font-medium text-[#5f5d7a]">
                Generate 9:16 Hinglish scripts, storyboards &amp; publish across platforms
              </p>
            </div>
          </div>
          <Link
            href="/crm/ai-agents"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5b45ff] hover:underline"
          >
            Open Reel Studio <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>
    </div>
  );
}
