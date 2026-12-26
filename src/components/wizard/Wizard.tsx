"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  QUESTION_SET,
  getQuestion,
  getNextQuestionId,
  getProgress,
  pruneAnswers,
} from "@/lib/questions";
import type { AnswerMap, AnswerValue } from "@/lib/schema/answers";
import { ConsentGate } from "./ConsentGate";
import { QuestionStep } from "./QuestionStep";
import { ProgressBar } from "./ProgressBar";
import { GeneratingView } from "./GeneratingView";
import { Logo } from "@/components/ui/Logo";
import { MockProvider } from "@/lib/ai/mock";
import { DEMO_WAIT_SEC } from "@/demo/config";
import { encodePlan } from "@/demo/result-link";

const set = QUESTION_SET;

type Phase = "consent" | "asking" | "generating" | "finalizing" | "error";

/** 100% 達成演出から router.push までのホールド秒数(ms)。
 *  「結果完成 → 眩しいフラッシュ → 結果画面」の流れを体感させるため、
 *  バーが 100% に着地する 500ms + 演出を見せる時間として 1.8s 取る。 */
const FINALIZE_HOLD_MS = 1800;

/**
 * 診断ウィザード(デモ版)。
 * 本体との違いは submit() だけ。回答は送信も保存もせず、ブラウザの中で結果を組み立てる。
 */
export function Wizard() {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("consent");
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentId, setCurrentId] = useState<string>(set.firstId);
  const [history, setHistory] = useState<string[]>([]);

  // 待ち時間の途中でトップ等へ移動した人を、後から結果画面へ引き戻さないための目印。
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 質問遷移・フェーズ遷移のたびにページトップへスクロール
  // (前の質問のスクロール位置が引き継がれて気持ち悪いのを防ぐ)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentId, phase]);

  // 診断中の離脱防止。
  // - asking / generating / finalizing フェーズで離脱を試みたら警告する
  // - beforeunload(タブを閉じる・リロード)→ ブラウザネイティブの確認ダイアログ
  // - popstate(ブラウザバック)→ confirm() を出し、キャンセル時は history.pushState で URL を戻す
  //
  // 注意点:
  // - consent / error / 結果画面遷移後 は対象外(ユーザーが意図的に出ようとしている / 出てもよい)
  // - 結果画面へ遷移すると Wizard が unmount され、cleanup でガードが外れる
  const shouldGuardLeave =
    phase === "asking" || phase === "generating" || phase === "finalizing";

  useEffect(() => {
    if (!shouldGuardLeave) return;

    // 1) beforeunload — タブを閉じる・リロード時
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Chrome は returnValue を空文字でも要求する。
      // 表示される文言は最近のブラウザではカスタマイズ不能でブラウザ規定のもの。
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);

    // 2) popstate — ブラウザバック / 進む
    // history に「現在地」のダミーエントリを 1 つ積んでおき、戻られたら confirm を出し、
    // 取り消しなら pushState で再度ダミーを積み直す。
    // (Next.js Router の back() を奪うのは難しいので、ブラウザ操作レベルでガードする)
    const guardKey = "__nexus_wizard_guard__";
    try {
      window.history.pushState({ [guardKey]: true }, "");
    } catch {
      /* SSR や iframe では失敗するが、その場合は単に保護できないだけ */
    }
    const onPopState = () => {
      const ok = window.confirm(
        "診断中です。離脱すると入力した回答は失われます。本当に戻りますか?",
      );
      if (!ok) {
        // 戻る操作を打ち消すため、再度ダミーを積み直す
        try {
          window.history.pushState({ [guardKey]: true }, "");
        } catch {
          /* 失敗しても致命ではない */
        }
      } else {
        // ユーザーが「OK」(離脱)を選んだので、もう一度戻して履歴から完全に離脱
        // (ダミーを積んだぶんを消費するため pop 相当に戻す)
        window.history.back();
      }
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
    };
  }, [shouldGuardLeave]);

  const question = getQuestion(set, currentId);

  function setAnswer(value: AnswerValue | undefined) {
    // value=undefined は「未入力に戻す」=該当 ID を answers から削除する。
    // number 型で入力が空欄/不正に戻った場合に使う。
    setAnswers((prev) => {
      if (value === undefined) {
        if (!(currentId in prev)) return prev;
        const { [currentId]: _drop, ...rest } = prev;
        void _drop;
        return rest;
      }
      return { ...prev, [currentId]: value };
    });
  }

  const currentAnswer = answers[currentId];

  // 入力済みか(必須質問は値が必要。任意は空でも可)
  // - multi: 1個以上必須(specs v2 §8-2)
  // - number: 整数で範囲内であることを NumberInput 側がコミット済みであることが必要
  // - text/textarea: 空白でない文字列が必要
  const answered = (() => {
    if (!question) return false;
    if (!question.required) return true;
    if (question.type === "multi") {
      return Array.isArray(currentAnswer) && currentAnswer.length > 0;
    }
    if (question.type === "number") {
      if (typeof currentAnswer !== "number" || !Number.isInteger(currentAnswer)) {
        return false;
      }
      if (
        question.numberMin !== undefined &&
        currentAnswer < question.numberMin
      ) {
        return false;
      }
      if (
        question.numberMax !== undefined &&
        currentAnswer > question.numberMax
      ) {
        return false;
      }
      return true;
    }
    // single / text / textarea
    return typeof currentAnswer === "string" && currentAnswer.trim() !== "";
  })();

  const nextId = question ? getNextQuestionId(set, currentId, answers) : null;
  const isLast = nextId === null;

  // 進捗バー用スナップショット(セクション化・案C)
  const snapshot = question
    ? getProgress(set, currentId, answers, history)
    : null;

  function goNext() {
    if (!answered) return;
    if (isLast) {
      void submit();
      return;
    }
    if (nextId) {
      setHistory((h) => [...h, currentId]);
      setCurrentId(nextId);
    }
  }

  /**
   * MAY(任意)質問をスキップして次へ進む。
   * - 現在地の回答を削除(放棄として扱う)
   * - 履歴は積む(戻れる)
   * - 次が無ければ submit
   */
  function goSkip() {
    if (!question || question.required) return;
    // 現在地の回答を消す(空欄での通過 = 未指定として扱う)
    setAnswers((prev) => {
      if (!(currentId in prev)) return prev;
      const { [currentId]: _drop, ...rest } = prev;
      void _drop;
      return rest;
    });
    if (isLast) {
      // ラスト MAY (free_note 等) を空でスキップ = そのまま生成へ
      void submit();
      return;
    }
    if (nextId) {
      setHistory((h) => [...h, currentId]);
      setCurrentId(nextId);
    }
  }

  function goBack() {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setCurrentId(prev);
      return h.slice(0, -1);
    });
  }

  /**
   * デモでは AI を呼ばず、MockProvider がブラウザの中で回答から結果を組み立てる。
   * 一瞬で終わるので、ロード画面を見せるために DEMO_WAIT_SEC まで待つ
   * (100% 達成の演出 FINALIZE_HOLD_MS もこの時間に含む)。
   */
  async function submit() {
    setPhase("generating");
    try {
      const [plan] = await Promise.all([
        // 放棄した分岐の回答を除き、実際に辿った質問の回答だけを使う(本体と同じ)。
        new MockProvider().generateCareerPlan(pruneAnswers(set, answers)),
        new Promise((resolve) =>
          window.setTimeout(resolve, DEMO_WAIT_SEC * 1000 - FINALIZE_HOLD_MS),
        ),
      ]);
      const code = await encodePlan(plan);
      if (!mountedRef.current) return;
      setPhase("finalizing");
      window.setTimeout(() => {
        if (mountedRef.current) router.push(`/r/#${code}`);
      }, FINALIZE_HOLD_MS);
    } catch {
      setPhase("error");
    }
  }

  // 必須でない質問では「スキップ」ボタンを表示する
  const showSkip = phase === "asking" && question && !question.required;

  // ----- 描画 -----
  return (
    <>
      <header className="relative z-10 border-b border-line/70 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center">
          <Logo />
        </div>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-5 py-10 sm:py-14">
        {phase === "consent" && (
          <ConsentGate
            onConsent={() => setPhase("asking")}
          />
        )}

        {phase === "asking" && question && snapshot && (
          <div>
            <div className="mb-9">
              <ProgressBar snapshot={snapshot} />
            </div>

            <QuestionStep
              question={question}
              value={currentAnswer}
              onChange={setAnswer}
              onEnter={goNext}
            />

            <div className="flex items-center justify-between mt-10 gap-3">
              <button
                type="button"
                onClick={goBack}
                disabled={history.length === 0}
                className={`text-sm font-medium rounded-full px-5 py-2.5 border transition ${
                  history.length === 0
                    ? "border-line/50 text-mute/40 cursor-not-allowed"
                    : "border-line text-mute hover:text-ice hover:border-cyan"
                }`}
              >
                戻る
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={!answered}
                className={`inline-flex items-center gap-2 font-bold rounded-full px-7 py-3 transition ${
                  answered
                    ? "bg-gradient-to-r from-cyan to-violet text-bg hover:scale-[1.03] glow-ring"
                    : "bg-panel2 text-mute cursor-not-allowed"
                }`}
              >
                {isLast ? "結果を生成する" : "次へ"}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/*
              MAY(required:false)質問の補助:
              - 「スキップして次へ」ボタンを「次へ」の下に薄く配置(見落とされず、かつ目立ちすぎない)。
              - 自由記述(textarea/text)で空欄のまま通過したいユーザーにも有効。
              - 現在地の回答を破棄してから次へ進めるので、戻った時に空欄として再表示される。
            */}
            {showSkip && (
              <div className="mt-4 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={goSkip}
                  className="text-xs text-mute hover:text-ice transition underline underline-offset-4 decoration-dotted"
                >
                  この質問はスキップして次へ →
                </button>
                <p className="text-[0.65rem] text-mute/60">
                  この質問は任意です。答えなくても結果を生成できます。
                </p>
              </div>
            )}

            {/* iOS Safari でツールバーが消えた状態でも「次へ」ボタンが画面下端に来ず、
                1回タップで反応するよう、ボタン下に余白(次へボタン約2個分)を確保する。 */}
            <div aria-hidden="true" className="h-24" />
          </div>
        )}

        {/* 同じインスタンスを使い回し、フェーズに応じて status を切り替える。
            こうすることで useFakeProgress 内の lastRef / state がリセットされず、
            loading の進捗(例: 96%)から finalizing(success)で 100% にスムーズ着地できる。
            別 jsx 節に分けると React は別コンポーネントとして unmount→mount してしまい、
            fraction が 0 にリセットされてしまう。 */}
        {(phase === "generating" || phase === "finalizing") && (
          <GeneratingView
            status={phase === "finalizing" ? "success" : "loading"}
          />
        )}

        {phase === "error" && (
          <div className="glow-card rounded-3xl p-7 sm:p-10 text-center rise">
            <div className="text-4xl mb-5">⚠️</div>
            <h2 className="font-display text-xl font-semibold mb-3">
              生成に失敗しました
            </h2>
            <p className="text-mute text-sm leading-relaxed mb-7">
              一時的な問題かもしれません。回答は保持しているので、もう一度お試しください。
            </p>
            <button
              type="button"
              onClick={() => void submit()}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan to-violet text-bg font-bold rounded-full px-7 py-3.5 hover:scale-105 transition glow-ring"
            >
              もう一度生成する
            </button>
          </div>
        )}
      </main>
    </>
  );
}
