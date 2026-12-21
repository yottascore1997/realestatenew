import { Calendar, Users, Phone, FileText } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const typeConfig = {
  PROPERTY_SHOWING: { icon: Calendar, bg: "bg-[#5b45ff]/12 border border-[#5b45ff]/25", color: "text-[#5b45ff]" },
  CLIENT_MEETING: { icon: Users, bg: "bg-indigo-100 border border-indigo-200", color: "text-indigo-700" },
  FOLLOW_UP_CALL: { icon: Phone, bg: "bg-emerald-100 border border-emerald-200", color: "text-emerald-700" },
  DOCUMENT_SIGNING: { icon: FileText, bg: "bg-amber-100 border border-amber-200", color: "text-amber-700" },
};

interface Activity {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  type: keyof typeof typeConfig;
}

interface UpcomingActivitiesProps {
  data: Activity[];
}

export function UpcomingActivities({ data }: UpcomingActivitiesProps) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Calendar className="h-4 w-4 text-[#5b45ff]" />
            Upcoming Activities
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">Site visits &amp; follow-ups</p>
        </div>
        <span className="rounded-lg bg-[#f3f1ff] px-2.5 py-1 text-[11px] font-bold text-[#4338ca] border border-[#e3deff]">
          {data.length} scheduled
        </span>
      </CardHeader>
      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No upcoming follow-ups or site visits
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data.map((activity) => {
            const config = typeConfig[activity.type] ?? typeConfig.FOLLOW_UP_CALL;
            const Icon = config.icon;
            return (
              <li
                key={activity.id}
                className="flex items-center gap-3 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3 transition-all hover:border-[#c7beff] hover:bg-[#f2efff]"
              >
                <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm", config.bg)}>
                  <Icon className={cn("h-4 w-4", config.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#151236]">{activity.title}</p>
                  <p className="truncate text-xs font-medium text-[#5f5d7a]">{activity.subtitle}</p>
                </div>
                <span className="shrink-0 rounded-lg border border-[#d9d2ff] bg-white px-2.5 py-1 text-xs font-extrabold text-[#5b45ff] tabular-nums shadow-xs">
                  {activity.time}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
