import { cn } from "@/lib/utils";

type SectionBadgeProps = {
  label: string;
  /** Invert for dark bands */
  alternate?: boolean;
  className?: string;
};

/** Editorial hairline eyebrow badge (v2 system). */
export function SectionBadge({ label, alternate = false, className }: SectionBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.16em]",
        alternate
          ? "border-white/20 text-white/80"
          : "border-outline-variant text-on-surface-variant",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
      <span>{label}</span>
    </div>
  );
}
