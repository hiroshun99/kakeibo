import { addDays } from "./periods.ts";
import type { Currency, CategoryCode } from "./types.ts";
import { CATEGORIES } from "./categories.ts";

const rules: [CategoryCode, RegExp][] = [
  ["transport", /交通|バス|電車|タクシー|地下鉄|ガソリン|駐車|新幹線|交通費|grab/i],
  ["medical", /病院|薬代|受診|歯医者|医療/],
  ["daily", /洗剤|ティッシュ|トイレットペーパー|日用品|シャンプー/],
  [
    "dining_leisure",
    /カフェ|ランチ|外食|スタバ|コーヒー|ラーメン|レストラン|居酒屋|ディナー|昼食|昼ごはん/,
  ],
  ["food", /スーパー|コンビニ|食費|食材|弁当|パン|野菜|牛乳|セブン|ファミマ|ローソン/],
  ["housing", /家賃|住居/],
  ["telecom", /スマホ|携帯|通信|ネット代/],
  ["utilities", /電気代|水道|ガス代/],
  ["insurance", /保険/],
  ["fashion_beauty", /洋服|美容|服代|靴/],
  ["social", /交際|プレゼント/],
  ["hobby_allowance", /趣味|ゲーム|書籍|本代/],
];
export function parseExpense(input: string, today: string, currency: Currency) {
  let text = input.normalize("NFKC").trim();
  if (
    !text ||
    text.length > 100 ||
    /貯金|貯蓄|返金|収入|給料|入金|取り消|キャンセル|記録しない|明日|来週|先週|先月|来月|万円|千円|ドル|USD|[$€]|[-−]\s*\d+円$/i.test(
      text.replace(/\d{4}-\d{1,2}-\d{1,2}/g, ""),
    )
  )
    throw Error("支出を1件、数字で入力してください。");
  const dates =
    text.match(
      /一昨日|おととい|昨日|きのう|今日|きょう|(?:\d{4}[年\/-])?\d{1,2}[月\/-]\d{1,2}日?/g,
    ) ?? [];
  if (dates.length > 1) throw Error("日付は1つにしてください。");
  let txnDate = today;
  const date = dates[0];
  if (date) {
    text = text.replace(date, " ");
    const parts = date.match(/\d+/g);
    if (parts) {
      if (parts.length === 2) parts.unshift(today.slice(0, 4));
      txnDate = parts.map((p) => p.padStart(2, "0")).join("-");
      const d = new Date(txnDate + "T00:00:00Z");
      if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== txnDate || txnDate > today)
        throw Error("今日以前の正しい日付を指定してください。");
    } else
      txnDate = addDays(
        today,
        /一昨日|おととい/.test(date) ? -2 : /昨日|きのう/.test(date) ? -1 : 0,
      );
  }
  if (currency === "JPY" ? /RM|MYR|リンギット/i.test(text) : /円|¥|JPY/i.test(text))
    throw Error("家計簿と同じ通貨で入力してください。");
  if (/[.．]\d/.test(text) && !/\d\.\d/.test(text)) throw Error("金額の形式を確認してください。");
  const matches = text.match(/[0-9]+(?:[,.][0-9]+)*/g);
  if (matches?.length !== 1 || /[-−]|\d+日|\d+月|\d+時|\d+個|\d+万|\d+千/.test(text))
    throw Error("金額を1つだけ入力してください。");
  const raw = matches[0];
  if (
    !/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw) ||
    (currency === "JPY" && raw.includes("."))
  )
    throw Error("金額の形式を確認してください。");
  const amount = Math.round(Number(raw.replaceAll(",", "")) * (currency === "JPY" ? 1 : 100));
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 999999999)
    throw Error("金額が範囲外です。");
  const categoryCode =
    rules.find(([, re]) => re.test(text))?.[0] ??
    CATEGORIES.find((c) => text.includes(c.ja) && c.code !== "savings")?.code ??
    "other";
  return { amount, txnDate, categoryCode, memo: input.trim() };
}
