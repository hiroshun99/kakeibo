<h1 align="center">家計簿 | Kakeibo</h1>

<p align="center">
  <strong>次の給料日まで、今日はあといくら使える？</strong><br>
  手取りを14の予算に分け、住居費・保険料・貯蓄を確保したうえで、今日使える金額を表示します。<br>
  Muse などのAIエージェントがカード利用通知を検知し、<strong>1日3回</strong>、支出を自動で記録します。
</p>

<p align="center">
  <a href="https://kakeibo-home.vercel.app/"><strong>家計簿を開く</strong></a>　·　
  <a href="#カード利用通知からの自動記録">自動記録の仕組み</a>　·　
  <a href="#はじめ方">はじめ方</a>　·　
  <a href="#english">English</a>　·　
  <a href="#開発者向け">開発者向け</a>
</p>

<p align="center">
  <img src="docs/phone.png" width="32%" alt="ホームで「昨日スーパーで1,280円」を食費として確認し、今日の予算を見る">
  <img src="docs/history.png" width="32%" alt="ダークモードの履歴で日付・分類・メモ・支出額を見返す">
  <img src="docs/trends.png" width="32%" alt="推移で食費や交通費などを直近6期間の棒グラフで比較する">
</p>

<p align="center"><sub>ホームで記録 → 履歴で確認 → 推移で振り返り。画面内の金額はすべて架空の例です。</sub></p>

## カード利用通知からの自動記録

カードで支払うたびに家計簿を開く必要はありません。Muse などの外部AIエージェントは、カードの利用通知を受け取ると、次の登録時刻に新しい取引をまとめて家計簿に書き込みます。**登録のタイミングは1日3回**です。

```mermaid
flowchart LR
    A["カード利用通知"] -->|検知| B["Muse などのAIエージェント"]
    B -->|1日3回まとめて登録| C["家計簿の履歴・予算"]
```

たとえば、前回の書き込み後にカフェで450円、スーパーで1,280円をカードで支払うと、次の書き込みで2件が履歴に並びます。ホームの支出合計には1,730円が加わります。

通知の検知と書き込みのスケジュールは、外部エージェント側で設定します。支払い直後はまだ履歴に載っていないことがあるので、同じ支出を手入力する前に次の反映を待つと、二重登録を防げます。現金など通知の届かない支出は、ホームの「文章で記録」や「すぐ記録」で追加できます。

## はじめ方

1. [アカウントを作成](https://kakeibo-home.vercel.app/register)し、画面内で登録を完了します。
2. 表示言語（日本語・英語）と通貨（日本円・マレーシアリンギット）を選びます。**通貨は初期設定後に変更できません。**
3. 手取り、世帯人数、住まい、車の有無、住居費と保険料を入力します。自動配分された予算を確認してホームへ進みます。

### ひとことで支出を記録

ホームの「文章で記録」に入力し、**確認 → 分類を確認・修正 → 記録する** の順に進みます。入力した文章はメモとして履歴に残ります。

| 入力例 | 日付 | 金額 | 分類候補 |
| --- | --- | ---: | --- |
| 昨日スーパーで1,280円 | 昨日 | ¥1,280 | 食費 |
| ランチ950円 | 今日 | ¥950 | 外食・レジャー |
| 一昨日GrabでRM12.50 | 一昨日 | RM12.50 | 交通 |

日本語で1件ずつ、100文字以内で入力してください。金額は家計簿の通貨で数字を1つだけ指定します。日付を省くと、円は日本時間、リンギットはマレーシア時間の当日になります。ブラウザ内でキーワードから分類を推定し、「記録する」を押すと保存します。

- **いつもの買い物**　「すぐ記録」で分類と金額をタップ。前回の金額が候補の先頭に出ます。
- **1枚のレシートに複数の分類**　「詳しく記録」で、合計2,000円を食費1,500円と日用品500円のように分けて保存できます。
- **ボーナスや臨時収入**　今期の生活費に加えるか、貯蓄に回すかを選べます。

## 今月の残額と、今日使える金額の違い

![パソコン版ホーム。手取り35万円、今月の残額31万3,180円、今日使っていい金額8,260円の例](docs/home.png)

12月14日時点で、手取り35万円、支出合計36,820円とします。画面の例では、家賃と保険料はこれから支払い、貯蓄分もまだ取り分けていません。

| 計算の流れ | 金額 |
| --- | ---: |
| 手取りから支出を引いた今月の残額 | 313,180円 |
| 未払いの住居費・保険料と貯蓄予算を確保 | −91,000円 − 73,500円 |
| 月末まで自由に使える金額 | 148,680円 |
| 今日を含めて月末までの18日間で割った目安 | **1日8,260円** |
| 25日の給料日前日までの11日分 | **90,860円** |

1日の上限を自分で決めたい場合は、設定で日額を指定できます。指定した上限から、当日の支出（住居・保険・貯蓄を除く）を引いた額が表示されます。いつでも自動計算に戻せます。

## 予算を見直す

| こんなとき | 使える機能 |
| --- | --- |
| 給料日に合わせて管理したい | 暦月、または給料日から次の給料日の前日までを選べます。今週の予算と、現在のペースで生活費が尽きる日の目安も表示します。 |
| 夏や冬の光熱費が気になる | 季節ごとに予算を上乗せできます。分類ごとの余りや使いすぎは次期に繰り越せます。住居・保険・貯蓄は繰越の対象外です。 |
| 目標額まであとどれくらいか知りたい | 貯金の開始残高とこれまでの貯蓄、毎月のペースから達成時期を予測します。期間終了時の余りは貯蓄に自動計上します。 |
| 固定費の増加に気づきたい | 支払先や金額の繰り返しからサブスク候補を見つけ、値上がりや3か月以上続く支払いを知らせます。 |
| 予算が暮らしに合わなくなった | 分類別の推移、前月比、前年同月比を確認し、過去の支出をもとにした予算案を今期だけ適用できます。 |

<details>
<summary>金額の見方と保存時の注意</summary>

- ホームの支出合計には貯蓄への移動が含まれます。前月比・前年同月比と推移では、貯蓄への移動を除いた支出を比較します。
- 「貯金」は開始残高と選択期間末までの貯蓄記録の合計です。開始残高は手取りに含めません。
- 予算を80%以上使った分類や、期間の経過に対して支出が速い分類は赤く表示します。
- 保存結果が分からないときは、まず履歴を確認してください。同じ入力画面で内容を変えずに再試行すると、重複防止のため同じリクエストIDを使います。

</details>

<details>
<summary>ログインとアプリの更新情報</summary>

- メールアドレスとパスワードでログインします。登録は画面内で完了し、メールの所有確認は行いません。現在、パスワードを忘れた場合の再設定は利用できません。ログイン後は現在のパスワードを使って変更できます。
- [設定](https://kakeibo-home.vercel.app/settings)の最下部にある「アプリ情報」で、表示中のバージョン、最終更新日時（円はJST、リンギットはMYT）、更新内容を確認できます。

</details>

## English

[Open Kakeibo](https://kakeibo-home.vercel.app/) to see how much you can spend today after setting aside housing, insurance and savings. Choose Japanese or English, select JPY or MYR, and enter your take-home pay and household details to get a budget across 14 categories. The currency is fixed after setup.

**Automatic card expense tracking.** An external AI agent such as Muse detects card transaction notifications and writes new transactions to Kakeibo in batches **three times a day**. Configure notification access and the schedule in the agent. Check History after the next batch before adding a card purchase manually.

For cash purchases or other expenses without notifications, tap a category and an amount for quick entry, or enter one expense in Japanese, such as `今日GrabでRM12.50`. Review the date, amount and category before saving. You can also split receipts, track spending by payday, and compare six budget periods. Password recovery is currently unavailable.

## 開発者向け

**React 19 · TypeScript · TanStack Start · Tailwind CSS v4 · Better Auth · PostgreSQL**

Node.js 24 と npm を使用します。

```bash
git clone https://github.com/hiroshun99/kakeibo.git
cd kakeibo
npm ci
npm run dev
```

開発サーバーは [localhost:8080](http://localhost:8080) で起動します。`DATABASE_URL` が未設定の場合はメモリ上の PGlite を使用し、サーバーを停止するとデータが消えます。本番では永続化用の PostgreSQL（Neon など）を設定してください。

| コマンド | 確認できること |
| --- | --- |
| `npm run typecheck` | TypeScript の型チェック |
| `npm run test:ledger` | 予算計算、文章入力、分割保存のロールバック、重複防止 |
| `node --test scripts/app-release.test.mjs` | 設定に表示するバージョンと更新内容 |
| `npm run build` | 本番用ビルドと、接続先を設定した場合のDBマイグレーション |

- **更新情報**　ビルド日時、コミットIDの先頭7文字、公開コミットの件名を使用します。英語の更新内容はコミット本文の独立した行に `Release-en: ` を付けて指定できます。Git情報が取得できない項目は省略します。
- **開発用MCP**　[外部エージェントによる自動記録](#カード利用通知からの自動記録)とは別に、[MCPの試作と検証手順](MCP.md) を開発環境向けに用意しています。公開版の文章入力は通常の認証付き支出登録を使用します。
