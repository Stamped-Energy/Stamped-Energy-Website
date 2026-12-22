const STATUS = [
  { label: "Constraint", tone: "bg-semantic-constraint" },
  { label: "Verified", tone: "bg-semantic-verified" },
  { label: "Fault", tone: "bg-semantic-fault" },
  { label: "Modelled", tone: "bg-semantic-modelled" },
] as const;

type V2VerificationPanelProps = {
  sampleCheck: string;
  compact?: boolean;
};

export function V2VerificationPanel({ sampleCheck, compact }: V2VerificationPanelProps) {
  return (
    <div
      className={
        compact
          ? "border border-white/10 bg-white/5 p-5"
          : "border border-outline-variant bg-surface-low p-6 md:p-8"
      }
    >
      <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-on-surface-variant">
        Sample check
      </p>
      <p
        className={
          compact
            ? "mt-3 text-sm leading-7 text-white/85"
            : "mt-3 text-sm leading-7 text-on-surface-variant md:text-base"
        }
      >
        {sampleCheck}
      </p>
      <ul className="mt-6 flex flex-wrap gap-3">
        {STATUS.map((s) => (
          <li
            key={s.label}
            className="inline-flex items-center gap-2 border border-outline-variant/80 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-on-surface-variant"
          >
            <span className={`h-2 w-2 ${s.tone}`} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        <span className="v2-cta-rect border border-outline-variant px-4 py-2 text-xs font-medium text-on-surface-variant">
          Evidence
        </span>
        <span className="v2-cta-rect bg-primary px-4 py-2 text-xs font-semibold text-on-primary">Approve</span>
        <span className="v2-cta-rect border border-outline-variant px-4 py-2 text-xs font-medium text-on-surface-variant">
          Comment
        </span>
      </div>
    </div>
  );
}