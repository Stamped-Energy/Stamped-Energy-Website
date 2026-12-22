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
        "border-t pt-6",
        compact
          ? "border-white/[0.16]"
          : "border-outline-variant",
      )}
    >
      <div className="flex items-center justify-between gap-4 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em]">
        <span className={compact ? "text-white/52" : "text-on-surface-variant"}>
          Illustrative check
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5",
            compact ? "text-white/86" : "text-semantic-verified",
          )}
        >
          <span className="h-1.5 w-1.5 bg-semantic-verified" aria-hidden />
          Envelope pass
        </span>
      </div>

      <p
        className={cn(
          "mt-4 border-l-2 border-primary pl-4 text-[0.94rem] leading-7",
          compact ? "text-white/84" : "text-on-surface-variant",
        )}
      >
        {sampleCheck}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {STATUS.map((s) => (
            <li
              key={s.label}
              className={cn(
                "inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.14em]",
                compact ? "text-white/70" : "text-on-surface-variant",
              )}
            >
              <span
                className={cn("h-1.5 w-1.5", s.tone, compact && s.darkRing && "ring-1 ring-white/40")}
                aria-hidden
              />
              {s.label}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <span
            className={cn(
              "font-mono text-[0.6rem] uppercase tracking-[0.16em]",
              compact ? "text-white/55" : "text-on-surface-variant",
            )}
          >
            Evidence · Approve · Hold
          </span>
        </div>
      </div>
    </div>
  );
}
