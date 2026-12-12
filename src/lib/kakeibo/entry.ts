/** Keep a key through an uncertain network result. A deliberate new entry gets a new key. */
export function entryKey() {
  let last: { body: string; id: string } | undefined;
  return (data: object) => {
    const body = JSON.stringify(data);
    if (!last || last.body !== body) last = { body, id: crypto.randomUUID() };
    return last.id;
  };
}

export function validDate(value: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export function validAmount(amount: unknown): amount is number {
  return typeof amount === "number" && Number.isSafeInteger(amount) && amount > 0;
}
