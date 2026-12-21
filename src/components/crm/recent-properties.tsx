import Link from "next/link";
import { Building2, ArrowRight, BedDouble, Bath, Maximize2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

interface RecentProperty {
  id: string;
  title: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number | null;
  image: string;
  status: string;
}

interface RecentPropertiesProps {
  data: RecentProperty[];
}

const statusClasses: Record<string, string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  RESERVED: "bg-amber-100 text-amber-800 border-amber-200",
  SOLD: "bg-rose-100 text-rose-800 border-rose-200",
  UNDER_OFFER: "bg-indigo-100 text-indigo-800 border-indigo-200",
};

export function RecentProperties({ data }: RecentPropertiesProps) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Building2 className="h-4 w-4 text-[#5b45ff]" />
            Recent Properties
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">Latest inventory &amp; pricing</p>
        </div>
        <Link
          href="/crm/properties"
          className="inline-flex items-center gap-1 rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] transition-colors hover:bg-[#5b45ff] hover:text-white"
        >
          Inventory <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No properties listed yet
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data.map((prop) => (
            <li key={prop.id}>
              <Link
                href="/crm/properties"
                className="flex items-center gap-3 rounded-xl border border-[#e3deff] bg-[#f8f7ff] p-2.5 transition-all hover:border-[#c7beff] hover:bg-[#f2efff]"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#d9d2ff] bg-[#ede9fe]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prop.image || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400"}
                    alt={prop.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-[#151236]">{prop.title}</p>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        statusClasses[prop.status] ?? "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {prop.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium text-[#5f5d7a]">{prop.address}</p>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#5b45ff] tabular-nums">
                      {formatINR(prop.price)}
                    </span>
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-[#4f4b6e]">
                      <span className="inline-flex items-center gap-0.5">
                        <BedDouble className="h-3 w-3" /> {prop.bedrooms}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Bath className="h-3 w-3" /> {prop.bathrooms}
                      </span>
                      {prop.sqft ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Maximize2 className="h-3 w-3" /> {prop.sqft}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
