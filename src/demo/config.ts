/**
 * デモ版(GitHub Pages)の設定。
 *
 * このブランチは静的サイトとして書き出すため、サーバー処理(AI 生成・DB 保存)を持たない。
 * それ以外(全質問への回答・離脱防止・結果 URL の保存など)は本体と同じ動きにする。
 */

/** GitHub Pages のプロジェクトサイトはリポジトリ名の配下で配信される。next.config.ts と共有。 */
export const DEMO_BASE_PATH = "/career_advisor";

export const DEMO_REPO_URL = "https://github.com/kozakikaoru/career_advisor";

/** 送信してから結果画面へ移るまでの合計時間。実サービスの 2〜3 分をこの長さに縮めて見せる。 */
export const DEMO_WAIT_SEC = 20;
