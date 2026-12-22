import { cn } from "@/lib/utils";

const STATUS = [
  { label: "Constraint", tone: "bg-semantic-constraint", darkRing: false },
  { label: "Verified", tone: "bg-semantic-verified", darkRing: false },
  { label: "Fault", tone: "bg-semantic-fault", darkRing: false },
  { label: "Modelled", tone: "bg-semantic-modelled", darkRing: true },
] as const;

type V2VerificationPanelProps = {
  sampleCheck: string;
  compact?: boolean;
};

export function V2VerificationPanel({ sampleCheck, compact }: V2VerificationPanelProps) {
  return (
    <div
      className={cn(
        "border p-5 sm:p-6",
        compact
          ? "border-white/[0.14] bg-secondary/95 backdrop-blur-sm"
          : "border-outline-variant bg-surface-low p-6 md:p-8",
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b pb-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] border-white/[0.09]">
        <span className={compact ? "text-white/60" : "text-on-surface-variant"}>Sample check</span>
        <span className={compact ? "inline-flex items-center gap-1.5 text-white/85" : "inline-flex items-center gap-1.5 text-semantic-verified"}>
          <span className="h-1.5 w-1.5 bg-semantic-verified" aria-hidden />
          Envelope pass
        </span>
      </div>

      <p
        className={cn(
          "mt-4 text-sm leading-7",
          compact ? "text-white/88" : "text-on-surface-variant md:text-base",
        )}
      >
        {sampleCheck}
      </p>

      <ul className="mt-5 flex flex-wrap gap-2">
        {STATUS.map((s) => (
          <li
            key={s.label}
            className={cn(
              "inline-flex items-center gap-2 border px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em]",
              compact
                ? "border-white/[0.18] bg-white/[0.04] text-white/88"
                : "border-outline-variant bg-white text-on-surface-variant",
            )}
          >
            <span
              className={cn("h-2 w-2", s.tone, compact && s.darkRing && "ring-1 ring-white/40")}
              aria-hidden
            />
            {s.label}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-2 border-t pt-5 border-white/[0.08]">
        <span
          className={cn(
            "v2-cta-rect border px-4 py-2 font-mono text-[0.64rem] font-medium uppercase tracking-[0.12em]",
            compact
              ? "border-white/[0.2] text-white/80"
              : "border-outline-variant text-on-surface-variant",
          )}
        >
          Evidence
        </span>
        <span className="v2-cta-rect bg-primary px-4 py-2 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-on-primary">
          Approve
        </span>
        <span
          className={cn(
            "v2-cta-rect border px-4 py-2 font-mono text-[0.64rem] font-medium uppercase tracking-[0.12em]",
            compact
              ? "border-white/[0.2] text-white/80"
              : "border-outline-variant text-on-surface-variant",
          )}
        >
          Comment
        </span>
      </div>
    </div>
  );
}
