import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-[#151236]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "h-10 w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 text-sm font-medium text-[#151236] transition-all",
          "placeholder:text-[#8c89a6]",
          "hover:border-[#c7beff]",
          "focus:border-[#5b45ff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5b45ff]/15",
          error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs font-medium text-[#5f5d7a]">{hint}</p>}
      {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
