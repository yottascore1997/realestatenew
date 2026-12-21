import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormSection({ title, description, children, className }: FormSectionProps) {
  return (
    <div className={cn("crm-card rounded-2xl border border-[#e3deff] bg-white p-6", className)}>
      <div className="mb-5 border-b border-[#ece9fc] pb-4">
        <h3 className="text-base font-extrabold text-[#151236]">{title}</h3>
        {description && <p className="mt-1 text-xs font-medium text-[#5f5d7a]">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function FormGrid({ children, cols = 2 }: { children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  const gridClass =
    cols === 1 ? "grid-cols-1" : cols === 3 ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1 md:grid-cols-2";
  return <div className={cn("grid gap-5", gridClass)}>{children}</div>;
}
