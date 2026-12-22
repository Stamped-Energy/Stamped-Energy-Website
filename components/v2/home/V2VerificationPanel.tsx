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
        "rounded-2xl border p-6 sm:p-7",
        compact
          ? "border-white/[0.12] bg-white/[0.04]"
          : "border-black/[0.06] bg-[#F6F6F8]",
      )}
    >
      <div className="flex items-center justify-between gap-4 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em]">
        <span className={compact ? "text-white/56" : "text-on-surface-variant"}>
          Illustrative check
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1",
            compact
              ? "bg-semantic-verified/15 text-emerald-300"
              : "bg-semantic-verified/10 text-semantic-verified",
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-semantic-verified" aria-hidden />
          Envelope pass
        </span>
      </div>

      <p
        className={cn(
          "mt-4 text-[0.95rem] leading-7",
          compact ? "text-white/86" : "text-on-surface-variant",
        )}
      >
        {sampleCheck}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-5">
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {STATUS.map((s) => (
            <li
              key={s.label}
              className={cn(
                "inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.12em]",
                compact ? "text-white/72" : "text-on-surface-variant",
              )}
            >
              <span
                className={cn("h-2 w-2 rounded-full", s.tone, compact && s.darkRing && "ring-1 ring-white/40")}
                aria-hidden
              />
              {s.label}
            </li>
          ))}
        </ul>

        <span
          className={cn(
            "font-mono text-[0.6rem] uppercase tracking-[0.14em]",
            compact ? "text-white/52" : "text-on-surface-variant",
          )}
        >
          Evidence, approve, hold
        </span>
      </div>
    </div>
  );
}
