import { CareerPlanSchema, type CareerPlan } from "@/lib/schema/result";
import samplePlan from "./sample-plan.json";

/**
 * 結果画面に出すサンプル。開発中に AI で実際に生成した結果を固定データにしたもの。
 * ビルド時に実サービスと同じスキーマで検証し、形が崩れていればビルドを失敗させる。
 */
export function getSamplePlan(): CareerPlan {
  return CareerPlanSchema.parse(samplePlan);
}
