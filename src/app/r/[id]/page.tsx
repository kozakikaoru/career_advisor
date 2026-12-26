import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";
import { DEMO_RESULT_ID, DEMO_SITE_URL } from "@/demo/config";
import { DEMO_PERSONA_LABEL } from "@/demo/persona";
import { getSamplePlan } from "@/demo/sample-plan";

export const metadata: Metadata = {
  title: "進路ロードマップ(サンプル)",
  description: "進路ロードマップを 3 本のプランで提示する結果画面のサンプルです。",
};

// デモ版は DB を持たないので、サンプル結果の 1 ページだけを静的に書き出す。
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: DEMO_RESULT_ID }];
}

export default function ResultPage() {
  return (
    <ResultView
      plan={getSamplePlan()}
      url={`${DEMO_SITE_URL}/r/${DEMO_RESULT_ID}/`}
      notice={`「${DEMO_PERSONA_LABEL}」を想定して事前に AI で生成した結果のサンプルです。入力した回答は反映していません。`}
    />
  );
}
