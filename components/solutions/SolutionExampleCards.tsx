import type { SolutionExampleCard } from "@/lib/content/solutions";
import { cn } from "@/lib/utils";

export function SolutionExampleCards({
  label,
  items,
  className,
}: {
  label?: string;
  items: readonly SolutionExampleCard[];
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-5 md:grid-cols-2", items.length === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3", className)}>
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-col rounded-none border border-outline-variant bg-surface-lowest p-6 md:p-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            {label ? (
              <span className="border border-primary/35 px-2 py-0.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
                {label}
              </span>
            ) : null}
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
              {item.role}
            </span>
          </div>
          <p className="mt-4 text-sm leading-7 text-on-surface md:text-base">{item.copy}</p>
        </li>
      ))}
    </ul>
  );
}
