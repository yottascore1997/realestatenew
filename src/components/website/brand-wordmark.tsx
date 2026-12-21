import { cn } from "@/lib/utils";

type BrandWordmarkProps = {
  className?: string;
  size?: "default" | "inherit";
  /** light = white text on dark backgrounds */
  theme?: "dark" | "light";
};

export function BrandWordmark({ className, size = "default", theme = "dark" }: BrandWordmarkProps) {
  const isLight = theme === "light";
  return (
    <span
      className={cn(
        "font-sans font-extrabold tracking-tight",
        size === "default" && "text-lg",
        className
      )}
    >
      <span className={isLight ? "text-white" : "text-[#151236]"}>Tri</span>
      <span
        className={cn(
          "bg-gradient-to-r bg-clip-text text-transparent",
          isLight
            ? "from-[#d8ccff] via-[#a998ff] to-[#818cf8]"
            : "from-[#5b45ff] via-[#6d4aff] to-[#4338ca]"
        )}
      >
        yards
      </span>
    </span>
  );
}
