import test from "node:test";
import assert from "node:assert/strict";
import { entryKey, validAmount, validDate } from "./entry.ts";

test("retry keys are stable per form and change for new or edited receipts", () => {
  const key = entryKey();
  const data = { lines: [{ amount: 100 }, { amount: 200 }] };
  const first = key(data);
  assert.equal(key(structuredClone(data)), first);
  assert.notEqual(entryKey()(data), first);
  data.lines[1]!.amount++;
  assert.notEqual(key(data), first);
});

test("invalid calendar dates and partial minor units cannot enter the ledger", () => {
  assert.ok(validDate("2024-02-29"));
  for (const date of ["2025-02-29", "2026-04-31", "2026-13-01", "2026-01-01Z"])
    assert.ok(!validDate(date));
  assert.ok(validAmount(1));
  for (const value of [0, -1, null, 0.9, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.ok(!validAmount(value));
});
