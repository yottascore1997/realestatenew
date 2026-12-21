import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary:
    "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm shadow-[#5b45ff]/20 hover:brightness-110",
  secondary: "bg-[#151236] text-white hover:bg-[#241f57]",
  outline:
    "border border-[#e3deff] bg-white text-[#151236] hover:border-[#5b45ff] hover:text-[#5b45ff]",
  ghost: "text-[#5f5d7a] hover:bg-[#f3f1ff] hover:text-[#151236]",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-xs sm:text-sm",
  lg: "px-6 py-3 text-sm sm:text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
