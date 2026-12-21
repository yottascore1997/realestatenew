import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (page <= 3) return i + 1;
    if (page >= totalPages - 2) return totalPages - 4 + i;
    return page - 2 + i;
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3deff] bg-[#f8f7ff] px-4 py-3">
      <p className="text-xs font-semibold text-[#5f5d7a]">
        Page <span className="font-extrabold text-[#151236]">{page}</span> of{" "}
        <span className="font-extrabold text-[#151236]">{totalPages}</span> ({total} items)
      </p>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg border border-[#e3deff] bg-white p-2 text-[#151236] transition hover:border-[#5b45ff] disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn(
              "min-w-[34px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
              p === page
                ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                : "border border-[#e3deff] bg-white text-[#151236] hover:border-[#5b45ff]"
            )}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-lg border border-[#e3deff] bg-white p-2 text-[#151236] transition hover:border-[#5b45ff] disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
