"use client";
/**
 * Twin conversation chrome shared by machine agent and Scenarios.
 * Reuses Ask page turn bubbles + composer2 so Talk-with-agent feels like Ask.
 */
import { useRef, type ReactNode } from "react";
import { Composer } from "@/components/ask/AskClient";
import { StampedMascot } from "@/components/mascot/StampedMascot";
import { useOnChange } from "@/lib/effects";

export type TwinChatMsg = {
  from: "person" | "agent";
  text: string;
  who?: string;
  list?: string[];
};

const NEAR_BOTTOM_PX = 120;

/** Person ask as q-bubble; agent reply as Ask a-row with mascot. */
export function TwinChatMessages({ msgs }: { msgs: TwinChatMsg[] }) {
  const end = useRef<HTMLDivElement>(null);
  useOnChange(() => {
    const marker = end.current;
    if (!marker) return;
    const scroller = marker.closest(".twin-ask-scroll");
    if (scroller instanceof HTMLElement) {
      const room = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      if (room > NEAR_BOTTOM_PX) return;
    }
    marker.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs.length]);

  return (
    <div className="twin-ask-thread" aria-live="polite">
      {msgs.map((m, i) =>
        m.from === "person" ? (
          <div key={i} className="turn">
            <div className="q-bubble">{m.text}</div>
          </div>
        ) : (
          <div key={i} className="turn">
            <div className="a-row">
              <span className="a-mascot">
                <StampedMascot mode="answering" size={28} label={m.who ?? "Stamped agent"} />
              </span>
              <div className="a-prose">
                {m.who ? <p className="twin-ask-who">{m.who}</p> : null}
                <p className="a-lead">{m.text}</p>
                {m.list?.length ? (
                  <ul className="missing">
                    {m.list.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        ),
      )}
      <div ref={end} />
    </div>
  );
}

/** Sticky Ask composer at the foot of a Twin agent pane. */
export function TwinChatComposer({
  placeholder,
  foot = "Sandbox only · nothing is written to the plant",
  steps = {},
  value,
  onChange,
  onAsk,
  children,
}: {
  placeholder: string;
  foot?: string;
  steps?: Record<string, string>;
  value?: string;
  onChange?: (q: string) => void;
  onAsk: (q: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="twin-ask-pin">
      {children}
      <Composer
        steps={steps}
        placeholder={placeholder}
        foot={foot}
        onAsk={onAsk}
        value={value}
        onChange={onChange}
        thinkingMs={450}
      />
    </div>
  );
}
