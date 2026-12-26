import type { ReactNode } from "react";

/** 画面ごとの「デモではどう違うか」を添える補足枠。帯(DemoBanner)と同じ黄緑で揃える。 */
export function DemoNote({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={`rounded-xl border border-lime/30 bg-lime/[0.06] px-4 py-3 text-xs text-ice/80 leading-relaxed ${className}`}
    >
      <span className="font-display font-bold tracking-[0.15em] text-lime mr-2">
        DEMO
      </span>
      {children}
    </div>
  );
}
