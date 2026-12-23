"use client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { TwinTabs } from "@/components/twin/TwinFrame";
import { MachineSimWorkbench } from "@/components/twin/MachineSimWorkbench";
import { machineById, machineLabel } from "@/lib/twin/data";
import { configForMachine } from "@/lib/twin/config";
import { runsForMachine } from "@/lib/twin/runs";
import { useWays } from "@/lib/package.client";

export function MachineSettingsPage({ machineId }: { machineId: string }) {
  const isTwin = useWays().twin;
  const m = machineById(machineId);
  if (!m || m.buffer || !isTwin) notFound();
  const config = configForMachine(m.id);
  if (!config || m.coverage === "missing") notFound();
  const runs = runsForMachine(m.id);

  return (
    <Workspace
      exampleOnly
      crumbs={[
        { label: "Plant Twin", href: "/twin" },
        { label: "Machines", href: "/twin/machines" },
        { label: m.code, href: `/twin/machines/${m.id}` },
        { label: "Settings" },
      ]}
      askContext={`${machineLabel(m)} settings`}
      featureTestId="feature-twin-machine-settings"
      toolbar={{
        title: `${machineLabel(m)} · Settings`,
        headNote: "Sandbox · nothing sent to plant until Commit",
        primary: (
          <>
            <Link className="btn btn-sm" href={`/twin/machines/${m.id}`}>Machine hub</Link>
            <Link className="btn btn-sm" href={`/twin/machines/${m.id}/agent`}>Talk with agent</Link>
          </>
        ),
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page">
        {m.coverage === "stale" ? (
          <div className="twin-none" role="status">
            <p className="twin-none-t">These runs are out of date</p>
            <p>{m.code} was last calibrated {m.calibratedOn}. Treat sandbox results as directional until recalibration.</p>
          </div>
        ) : null}
        <MachineSimWorkbench machine={m} config={config} runs={runs} />
      </div>
    </Workspace>
  );
}
