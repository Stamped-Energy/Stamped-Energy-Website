type V2CouplingPanelProps = {
  activeStep: number;
};

type RowState = {
  dept: string;
  signal: string;
  status: string;
  tone: "constraint" | "verified" | "modelled" | "signal";
};

const STEP_STATES: readonly {
  caption: string;
  linkNote: string;
  rows: readonly RowState[];
}[] = [
  {
    caption: "Record coverage across shift handovers",
    linkNote: "Existing exports aligned to one timeline",
    rows: [
      { dept: "Process", signal: "Furnace zone logs & setpoints", status: "Mapped", tone: "modelled" },
      { dept: "Quality", signal: "Lot inspection & lab sheets", status: "Mapped", tone: "modelled" },
      { dept: "Planning", signal: "Charge schedule & re-plans", status: "Reading", tone: "signal" },
      { dept: "Maintenance", signal: "Stop codes & meter intervals", status: "Mapped", tone: "modelled" },
    ],
  },
  {
    caption: "Live cross-department coupling map",
    linkNote: "Upstream changes trace straight to downstream cost",
    rows: [
      { dept: "Process", signal: "Heat profile linked to soak time", status: "Coupled", tone: "signal" },
      { dept: "Quality", signal: "Reheat variance tied to lot risk", status: "Coupled", tone: "modelled" },
      { dept: "Planning", signal: "Handover waits priced by queue", status: "Coupled", tone: "modelled" },
      { dept: "Maintenance", signal: "Drive draw tied to baseline wear", status: "Coupled", tone: "modelled" },
    ],
  },
  {
    caption: "Proposed change tested before the floor moves",
    linkNote: "Run checked inside envelopes set beforehand",
    rows: [
      { dept: "Process", signal: "Delayed charge heat-up curve", status: "Modelled", tone: "modelled" },
      { dept: "Quality", signal: "Metallurgical hold window", status: "Constraint", tone: "constraint" },
      { dept: "Planning", signal: "Downstream rolling slot", status: "Checked", tone: "verified" },
      { dept: "Maintenance", signal: "Peak demand ramp profile", status: "Checked", tone: "verified" },
    ],
  },
  {
    caption: "Owner sign-off state on shift handover",
    linkNote: "Every department sees the same checked record",
    rows: [
      { dept: "Process", signal: "Setpoint window locked", status: "Verified", tone: "verified" },
      { dept: "Quality", signal: "Inspection limit active", status: "Constraint", tone: "constraint" },
      { dept: "Planning", signal: "Next charge sequenced", status: "Verified", tone: "verified" },
      { dept: "Maintenance", signal: "Baseline watch armed", status: "Modelled", tone: "modelled" },
    ],
  },
];

const TONE_CLASS: Record<RowState["tone"], string> = {
  constraint: "bg-semantic-constraint",
  verified: "bg-semantic-verified",
  modelled: "bg-semantic-modelled ring-1 ring-white/30",
  signal: "bg-primary",
};

export function V2CouplingPanel({ activeStep }: V2CouplingPanelProps) {
  const view = STEP_STATES[activeStep] ?? STEP_STATES[0];

  return (
    <div className="border border-white/[0.12] bg-white/[0.03] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/60">
          Plant coupling state
        </p>
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-white/45">{view.caption}</p>
      </div>
      <ul className="divide-y divide-white/[0.07]">
        {view.rows.map((row) => (
          <li key={row.dept} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 py-3 text-sm">
            <span className="font-display font-medium text-white">{row.dept}</span>
            <span className="truncate text-xs text-white/65 sm:text-[0.82rem]">{row.signal}</span>
            <span className="inline-flex items-center gap-2 border border-white/[0.14] bg-white/[0.03] px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/85">
              <span className={`h-1.5 w-1.5 ${TONE_CLASS[row.tone]}`} aria-hidden />
              {row.status}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-white/[0.08] pt-3 font-mono text-[0.62rem] text-white/50">
        {view.linkNote}
      </p>
    </div>
  );
}
