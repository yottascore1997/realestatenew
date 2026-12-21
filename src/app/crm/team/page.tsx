import Link from "next/link";
import { Plus, UsersRound, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const team = [
  { id: "1", name: "Sarah Johnson", email: "sarah@estatepro.com", role: "ADMIN", avatar: "https://i.pravatar.cc/150?u=sarahjohnson" },
  { id: "2", name: "Mayur Patil", email: "mayur@estatepro.com", role: "AGENT", avatar: "https://i.pravatar.cc/150?u=mayur" },
  { id: "3", name: "Lisa Park", email: "lisa@estatepro.com", role: "MANAGER", avatar: "https://i.pravatar.cc/150?u=lisa" },
];

export default function TeamPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
            <UsersRound className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              Access &amp; Roles
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-[#151236] sm:text-2xl">
              Team <span className="text-[#5b45ff]">Directory</span>
            </h1>
            <p className="text-xs font-medium text-[#5f5d7a]">Manage CRM admins, managers &amp; sales advisors</p>
          </div>
        </div>

        <Link
          href="/crm/employees"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Manage Staff <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {team.map((member) => (
          <Card key={member.id} className="text-center transition hover:-translate-y-0.5 hover:border-[#5b45ff]/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={member.avatar}
              alt={member.name}
              className="mx-auto h-16 w-16 rounded-full border-2 border-[#d9d2ff] object-cover shadow-sm"
            />
            <p className="mt-3 text-base font-extrabold text-[#151236]">{member.name}</p>
            <p className="text-xs font-medium text-[#5f5d7a]">{member.email}</p>
            <div className="mt-3">
              <Badge variant="info">{member.role}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
