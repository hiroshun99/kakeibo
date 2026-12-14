import test from "node:test";
import assert from "node:assert/strict";
import { parseExpense } from "../src/lib/kakeibo/natural.ts";
const parse = (text, currency = "JPY") => parseExpense(text, "2026-01-01", currency);
test("date rollover, category and full-width numbers", () => {
  const d = parse("昨日スーパーで１，２８０円");
  assert.equal(d.txnDate, "2025-12-31");
  assert.equal(d.categoryCode, "food");
  assert.equal(d.amount, 1280);
  assert.equal(parse("タクシー RM12.50", "MYR").amount, 1250);
});
test("reject ambiguous dates, amounts and currencies", () => {
  for (const text of [
    "カフェ",
    "電車200円とパン300円",
    "コーヒーRM5",
    "明日100円",
    "2025-02-30 スーパー200円",
    "100.5円",
    "交通費0円",
    "返金100円",
  ])
    assert.throws(() => parse(text), text);
});
test("savings transfers and incomplete decimals must not become ordinary expenses", () => {
  assert.throws(() => parse("貯金に5000円"));
  assert.throws(() => parse("コーヒー RM.50", "MYR"));
});

test("review uses the ledger date, keeps the memo and suggests a category", () => {
  assert.deepEqual(parse("ランチ950円"), {
    txnDate: "2026-01-01",
    amount: 950,
    categoryCode: "dining_leisure",
    memo: "ランチ950円",
  });
  assert.deepEqual(parse("一昨日GrabでRM12.50", "MYR"), {
    txnDate: "2025-12-30",
    amount: 1250,
    categoryCode: "transport",
    memo: "一昨日GrabでRM12.50",
  });
  assert.equal(parse("お店で500円").categoryCode, "other");
  assert.throws(() => parse("交通費200円", "MYR"));
});
