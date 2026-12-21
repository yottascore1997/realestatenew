import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";

const VARIANTS = {
  violet: {
    bar: "from-[#5b45ff] to-[#7c5cff]",
    iconBox: "bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25",
    badge: "bg-[#f2eeff] text-[#4338ca]",
  },
  indigo: {
    bar: "from-[#4338ca] to-[#6366f1]",
    iconBox: "bg-gradient-to-br from-[#1a1546] to-[#3730a3] text-white shadow-md shadow-indigo-900/20",
    badge: "bg-indigo-50 text-indigo-700",
  },
  emerald: {
    bar: "from-emerald-500 to-teal-600",
    iconBox: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25",
    badge: "bg-emerald-50 text-emerald-700",
  },
  amber: {
    bar: "from-amber-500 to-orange-500",
    iconBox: "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25",
    badge: "bg-amber-50 text-amber-700",
  },
  rose: {
    bar: "from-rose-500 to-pink-600",
    iconBox: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25",
    badge: "bg-rose-50 text-rose-700",
  },
};

interface StatCardProps {
  title: string;
  value: number | string;
  trend: number;
  icon: LucideIcon;
  variant?: keyof typeof VARIANTS;
  isCurrency?: boolean;
  subtitle?: string;
  delay?: number;
}

export function StatCard({
  title,
  value,
  trend,
  icon: Icon,
  variant = "violet",
  isCurrency,
  subtitle,
  delay = 0,
}: StatCardProps) {
  const v = VARIANTS[variant];
  const displayValue =
    typeof value === "number"
      ? isCurrency
        ? formatCurrency(value)
        : formatNumber(value)
      : value;
  const up = trend >= 0;

  return (
    <div
      className="crm-card crm-card-hover crm-rise group relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5"
      style={{ animationDelay: `${delay * 60}ms` }}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", v.bar)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5f5d7a]">{title}</p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#151236] tabular-nums">
            {displayValue}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
              )}
            >
              {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {up ? "+" : ""}
              {trend}%
            </span>
            <span className="text-[11px] font-medium text-[#64627f]">
              {subtitle ?? "vs last month"}
            </span>
          </div>
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
            v.iconBox
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
