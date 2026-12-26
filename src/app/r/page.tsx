import type { Metadata } from "next";
import { DemoResult } from "@/components/demo/DemoResult";

export const metadata: Metadata = {
  title: "進路ロードマップ",
  description: "あなたの進路ロードマップを 3 本のプランで提示します。",
};

export default function ResultPage() {
  return <DemoResult />;
}
