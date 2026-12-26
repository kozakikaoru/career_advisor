"use client";

import { useEffect, useState } from "react";
import type { CareerPlan } from "@/lib/schema/result";
import { decodePlan } from "@/demo/result-link";
import { ResultNotFound } from "@/components/result/ResultNotFound";
import { ResultView } from "@/components/result/ResultView";

type State =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; plan: CareerPlan; url: string };

/** URL の # 以降から結果を復元して表示する(本体の DB 読み出しに相当)。 */
export function DemoResult() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    const load = async () => {
      const url = window.location.href;
      const plan = await decodePlan(window.location.hash.slice(1));
      if (!active) return;
      setState(plan ? { status: "ready", plan, url } : { status: "missing" });
    };
    void load();
    window.addEventListener("hashchange", load);
    return () => {
      active = false;
      window.removeEventListener("hashchange", load);
    };
  }, []);

  if (state.status === "loading") return null;
  if (state.status === "missing") return <ResultNotFound />;
  return (
    <ResultView
      plan={state.plan}
      url={state.url}
      notice="このデモでは AI を使わず、回答をもとに定型の文章で結果を組み立てています。実際に AI が提案する内容とは異なります。"
    />
  );
}
