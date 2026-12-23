import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import type { SolutionExampleCard } from "@/lib/content/solutions";
import { cn } from "@/lib/utils";

/** Open editorial hairline columns (zero card-box soup). Supports light and dark surfaces. */
export function SolutionExampleCards({
  label,
  items,
  tone = "light",
  className,
}: {
  label?: string;
  items: readonly SolutionExampleCard[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";

  return (
    <ul
      className={cn(
        "grid gap-x-10 gap-y-10 md:grid-cols-2",
        items.length === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id}>
          <ScrollDriftCard
            yFrom={14 + (idx % 3) * 6}
            yTo={0}
            className={cn(
              "flex h-full flex-col border-t pt-6",
              dark ? "border-white/[0.14]" : "border-outline-variant",
            )}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              {label ? (
                <span className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                  {label}
                </span>
              ) : null}
              <span
                className={cn(
                  "font-mono text-[0.6rem] uppercase tracking-[0.12em]",
                  dark ? "text-white/55" : "text-on-surface-variant",
                )}
              >
                {item.role}
              </span>
            </div>
            <p
              className={cn(
                "mt-4 max-w-md font-display text-[1.12rem] font-normal leading-7 md:text-[1.2rem]",
                dark ? "text-white/88" : "text-on-surface",
              )}
            >
              {item.copy}
            </p>
          </ScrollDriftCard>
        </li>
      ))}
    </ul>
  );
}
