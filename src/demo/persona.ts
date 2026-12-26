import type { AnswerMap } from "@/lib/schema/answers";

/**
 * 短縮版デモで答えてもらう質問(ORIGIN / GOAL / MINDSET から 1 問ずつ)。
 * どれも後続の分岐を変えない質問なので、未回答でも進捗バーの分母は変わらない。
 */
export const DEMO_QUESTION_IDS = ["education", "goal_workstyle", "risk_pref"];

/** 画面に出すサンプル人物の説明。 */
export const DEMO_PERSONA_LABEL = "Webエンジニア・実務 3〜5 年";

/**
 * サンプル人物の回答。DEMO_QUESTION_IDS の 3 問だけを空けてある。
 * 結果画面のサンプル(sample-plan.json)と同じ人物像に揃えている。
 */
export const DEMO_PREFILL_ANSWERS: AnswerMap = {
  // ORIGIN
  age: 28,
  stage: "employed",
  employment_type: "fulltime",
  current_job_field: "Webエンジニア",
  years_employed: "3to5",
  knowledge_fields: ["it_web", "software_dev"],
  current_income: "300to500",
  life_constraint: ["none"],
  location: "metro",
  time_available: "1to3h",
  // GOAL
  change_intent: "continue",
  step_up_target: "specialist",
  goal_income: "800to1200",
  goal_horizon: "3y",
  goal_start_timing: "now",
  goal_commit: "5to20",
  // MINDSET
  leadership_role: "lead_neutral",
  social_pref: "team_strong",
  plan_style: "plan_first",
  unknown_field_jump: "jump_ok",
  change_attitude: "change_welcome",
  value_priority: ["freedom", "growth", "reward"],
  meaning_priority: "balance",
  competition_pref: "neither",
};
