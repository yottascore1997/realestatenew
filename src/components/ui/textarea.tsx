import { cn } from "@/lib/utils";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-bold text-[#151236]">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          "w-full rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2.5 text-sm font-medium text-[#151236] transition-all",
          "placeholder:text-[#8c89a6]",
          "hover:border-[#c7beff]",
          "focus:border-[#5b45ff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5b45ff]/15",
          error && "border-rose-400",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
