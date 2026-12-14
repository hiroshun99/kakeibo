# Meta Muse 連携用の家計簿プロトタイプ

開発用の仮ユーザー1名と一時DBだけで使う。Meta Muse の対応方式は未確認。実データや本番環境には接続しない。

ホームの「文章で記録」は本番でも利用でき、MCP を経由しない。以下は開発用 MCP の検証手順。

## 試す

Node 24 で npm ci を実行し、DATABASE_URL を空にして VITE_AUTH_ENABLED=false node_modules/.bin/vite dev --host 127.0.0.1 --port 3000 で起動する。初回はブラウザで予算の初期設定を完了する。開発用の仮ユーザーはメモリ上で作成される。サーバー停止時にはこの環境の記録が消える。

ホームの「文章で記録」に「昨日スーパーで1,280円」と入力し、確認後に分類を変更できる。「記録する」で保存。原文がメモになる。日本語の支出1件を対象とし、日付省略時は家計簿の現地日付。曖昧な日付や漢数字は入力前に数字と年月日に直す。

## MCP

Streamable HTTP のローカルURLは http://localhost:3000/api/mcp 。node scripts/check-mcp.mjs はツール一覧と下書きを確認する。node --test scripts/natural.test.mjs で解釈をテストする。

- preview_expense に text と任意の categoryCode を渡す。戻り値の display が通貨付きの金額。amount は円またはセン。
- 日付・金額・分類・メモをユーザーに示し、明示的な了承を待つ。変更があれば下書きを再作成する。
- confirm_expense に draftId と confirmed=true を渡す。有効期限は5分。再送前に履歴を確認する。了承の取得は呼び出し側の責任で、サーバーは会話内容を検証できない。

## 外部クライアントの検証

Muse が Streamable HTTP と固定 Bearer トークンに対応している場合に限り、ランダムな32バイト以上の秘密値を環境変数 KAKEIBO_MCP_TOKEN に設定し、node scripts/mcp-gateway.mjs を起動する。同じ環境変数で node scripts/check-mcp.mjs を実行すると中継経由になる。中継は 127.0.0.1:3100/mcp のみ。外部接続にはこのパスだけを HTTPS で中継できる環境が必要。開発サーバー全体は公開しない。OAuth 専用のクライアントには別途対応が必要。
