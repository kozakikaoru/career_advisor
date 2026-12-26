/**
 * デモ版(GitHub Pages)の設定。
 *
 * このブランチは静的サイトとして書き出すため、サーバー処理(AI 生成・DB 保存)を持たない。
 * 「回答 → 待ち時間の演出 → 事前に用意したサンプル結果」という画面の流れだけを見せる。
 */

/** GitHub Pages のプロジェクトサイトはリポジトリ名の配下で配信される。next.config.ts と共有。 */
export const DEMO_BASE_PATH = "/career_advisor";

export const DEMO_SITE_URL = `https://kozakikaoru.github.io${DEMO_BASE_PATH}`;
export const DEMO_REPO_URL = "https://github.com/kozakikaoru/career_advisor";

/** サンプル結果ページの ID(/r/sample/ だけを書き出す)。 */
export const DEMO_RESULT_ID = "sample";

/** 送信してから結果画面へ移るまでの合計時間。実サービスの 2〜3 分をこの長さに縮めて見せる。 */
export const DEMO_WAIT_SEC = 20;
