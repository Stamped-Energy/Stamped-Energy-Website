"use client";
/**
 * The machine's current configuration: every mapped setting, the setpoint it holds, the last measured actual, the
 * signed band drawn with the setpoint marked, and where the value came from. It sits above the run list so a
 * proposed change is always read against what the machine runs now. Read-only. Nothing on this card writes.
 */
import { TWIN_AS_OF } from "@/lib/twin/data";
import type { MachineConfig, MachineSetting } from "@/lib/twin/config";

/** The signed band as a thin track: the band in grey, the setpoint as an ink dot, the ends labelled. */
function SettingBand({ s }: { s: MachineSetting }) {
  const [lo, hi] = s.band;
  const span = hi - lo;
  const L = lo - span * 0.12;
  const H = hi + span * 0.12;
  const p = (v: number) => `${((v - L) / (H - L)) * 100}%`;
  const w = `${((hi - lo) / (H - L)) * 100}%`;
  return (
    <div className="twin-band">
      <div className="twin-band-track" role="img" aria-label={`${s.label}: signed ${lo} to ${hi} ${s.unit}, now ${s.current} ${s.unit}`}>
        <span className="twin-band-signed" style={{ left: p(lo), width: w }} />
        <span className="twin-band-now" style={{ left: p(s.current) }} />
      </div>
      <div className="twin-band-ends">
        <span>{lo} {s.unit}</span>
        <span>{hi} {s.unit}</span>
      </div>
    </div>
  );
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, ""));

export function MachineConfigCard({ config, code }: { config: MachineConfig; code: string }) {
  return (
    <div className="twin-card" data-testid="twin-machine-config">
      <div className="twin-card-h">
        <h2>Current configuration</h2>
        <span className="twin-card-h-note">
          Setpoints as of {TWIN_AS_OF} · bands signed by {config.signedBy}, {config.signedOn}
        </span>
      </div>
      <div className="twin-card-b twin-card-b-flush">
        <table className="twin-config">
          <caption>
            Every setting the plant has mapped on {code}, the value it runs at now, the signed band it has to stay
            inside, and when it last changed.
          </caption>
          <thead>
            <tr>
              <th scope="col">Setting</th>
              <th scope="col" className="right">Setpoint</th>
              <th scope="col" className="right">Measured</th>
              <th scope="col">Signed band</th>
              <th scope="col">Last changed</th>
              <th scope="col">Recipe</th>
            </tr>
          </thead>
          <tbody>
            {config.settings.map((s) => (
              <tr key={s.label}>
                <th scope="row">{s.label}</th>
                <td className="right twin-config-v">{fmt(s.current)} <span className="twin-config-u">{s.unit}</span></td>
                <td className="right twin-config-v twin-config-actual">{fmt(s.actual)} <span className="twin-config-u">{s.unit}</span></td>
                <td><SettingBand s={s} /></td>
                <td className="twin-config-meta">{s.changed}</td>
                <td className="twin-config-meta">{s.recipe}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="twin-card-f">A simulation below moves one of these settings. Nothing is written from this page.</p>
    </div>
  );
}
