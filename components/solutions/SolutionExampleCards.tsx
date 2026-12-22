import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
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
      {items.map((item, idx) => (
        <li key={item.id}>
          <ScrollDriftCard
            yFrom={16 + (idx % 3) * 8}
            yTo={0}
            className="flex h-full flex-col rounded-3xl border border-outline-variant bg-[#F6F6F7] p-7 md:p-8"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {label ? (
                <span className="rounded-full bg-[#FFF2F0] px-3 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                  {label}
                </span>
              ) : null}
              <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
                {item.role}
              </span>
            </div>
            <p className="mt-5 font-display text-[1.12rem] font-normal leading-7 text-on-surface md:text-[1.18rem]">
              {item.copy}
            </p>
          </ScrollDriftCard>
        </li>
      ))}
    </ul>
  );
}
