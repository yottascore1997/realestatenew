"use client";

import Link from "next/link";
import { Layers, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

interface PipelineStage {
  stage: string;
  label: string;
  count: number;
  value: number;
  percent: number;
}

interface DealPipelineProps {
  data: PipelineStage[];
}

const BAR_COLORS = [
  "from-[#5b45ff] to-[#4338ca]",
  "from-indigo-500 to-blue-600",
  "from-sky-500 to-cyan-600",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-600",
];

export function DealPipeline({ data }: DealPipelineProps) {
  const totalValue = data.reduce((sum, item) => sum + (item.value || 0), 0);

  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Layers className="h-4 w-4 text-[#5b45ff]" />
            Deal Pipeline
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Active stages · {formatINR(totalValue)} total
          </p>
        </div>
        <Link
          href="/crm/deals"
          className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] transition-colors hover:bg-[#5b45ff] hover:text-white"
        >
          Board <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No active pipeline deals yet
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((stage, idx) => (
            <div
              key={stage.stage}
              className="rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-3"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold text-[#151236]">{stage.label}</span>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#5b45ff] border border-[#e3deff]">
                    {stage.count} deals
                  </span>
                  <span className="font-extrabold text-[#151236]">{formatINR(stage.value)}</span>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e5e1fa]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                  style={{ width: `${Math.max(stage.percent, stage.count > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
