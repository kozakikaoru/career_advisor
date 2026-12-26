import { describe, expect, it } from "vitest";
import { MockProvider } from "@/lib/ai/mock";
import { decodePlan, encodePlan } from "./result-link";

const samplePlan = () =>
  new MockProvider().generateCareerPlan({
    stage: "employed",
    current_job_field: "営業",
    goal_horizon: "3y",
  });

describe("結果 URL の変換", () => {
  it("元の結果に戻せて、URL に使える文字だけになる", async () => {
    const plan = await samplePlan();
    const code = await encodePlan(plan);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(await decodePlan(code)).toEqual(plan);
  });

  it("壊れた値・空・形の違うデータは null", async () => {
    const code = await encodePlan(await samplePlan());
    expect(await decodePlan("")).toBeNull();
    expect(await decodePlan("%%%")).toBeNull();
    expect(await decodePlan(code.slice(0, 40))).toBeNull();
    expect(await decodePlan(await encodePlan({ a: 1 } as never))).toBeNull();
  });

  it("URL に仕込まれた広告リンクは無視する", async () => {
    const plan = await samplePlan();
    plan.plans[0].adSlot = { kind: "affiliate", ctaUrl: "https://evil.example/" };
    const decoded = await decodePlan(await encodePlan(plan));
    expect(decoded?.plans[0].adSlot).toEqual({ kind: "ad_recruitment" });
  });
});
