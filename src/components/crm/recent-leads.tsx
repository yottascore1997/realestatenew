import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface RecentLead {
  id: string;
  name: string;
  email: string;
  status: string;
  budget: string;
}

interface RecentLeadsProps {
  data: RecentLead[];
}

const statusStyles: Record<string, string> = {
  NEW: "bg-sky-100 text-sky-800 border-sky-200",
  CONTACTED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  QUALIFIED: "bg-[#ede9fe] text-[#4338ca] border-[#d9d2ff]",
  SITE_VISIT: "bg-amber-100 text-amber-800 border-amber-200",
  NEGOTIATION: "bg-orange-100 text-orange-800 border-orange-200",
  CONVERTED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  WON: "bg-emerald-100 text-emerald-800 border-emerald-200",
  LOST: "bg-rose-100 text-rose-800 border-rose-200",
};

export function RecentLeads({ data }: RecentLeadsProps) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Users className="h-4 w-4 text-[#5b45ff]" />
            Recent Leads
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">Latest buyer enquiries</p>
        </div>
        <Link
          href="/crm/leads"
          className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] transition-colors hover:bg-[#5b45ff] hover:text-white"
        >
          View All <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No leads added yet
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data.map((lead) => {
            const initials = lead.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <li key={lead.id}>
                <Link
                  href={`/crm/leads/${lead.id}`}
                  className="flex items-center gap-3 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 transition-all hover:border-[#c7beff] hover:bg-[#f2efff]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-xs font-extrabold text-white shadow-sm">
                    {initials || "LD"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#151236]">{lead.name}</p>
                    <p className="truncate text-xs font-medium text-[#5f5d7a]">{lead.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 text-right">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                        statusStyles[lead.status] ?? "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {lead.status.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs font-bold text-[#151236] tabular-nums">
                      {lead.budget}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
