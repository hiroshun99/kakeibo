import { useRef, useState, type FormEvent } from "react";
import { MessageSquareText, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES } from "@/lib/kakeibo/categories";
import { householdTimeZone, zonedNow } from "@/lib/kakeibo/dates";
import { entryKey } from "@/lib/kakeibo/entry";
import { formatMoney } from "@/lib/kakeibo/money";
import { parseExpense } from "@/lib/kakeibo/natural";
import type { CategoryCode, Currency } from "@/lib/kakeibo/types";
import { createTransaction } from "@/lib/server/kakeibo";
import { Button } from "./ui/button";
import { useI18n } from "./locale";

type Props = { userId: string; currency: Currency; onSaved: () => void };

export function ExpenseChat({ userId, currency, onSaved }: Props) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<ReturnType<typeof parseExpense> | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const requestKey = useRef(entryKey());
  const saving = useRef(false);
  const { locale } = useI18n();
  const ja = locale === "ja";
  const example = currency === "JPY" ? "昨日スーパーで1,280円" : "昨日スーパーでRM12.50";

  function review(event: FormEvent) {
    event.preventDefault();
    if (draft || saving.current) return;
    setError("");
    try {
      const today = zonedNow(householdTimeZone(currency)).ymd;
      setDraft(parseExpense(text, today, currency));
    } catch (err) {
      setError(
        ja && err instanceof Error
          ? err.message
          : "Enter one expense in Japanese with one amount in your ledger currency and a valid date.",
      );
    }
  }

  async function save() {
    if (!draft || saving.current) return;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      await createTransaction({
        data: {
          ...draft,
          expectedLedger: { userId, currency },
          requestId: requestKey.current(draft),
        },
      });
      requestKey.current = entryKey();
      toast.success(formatMoney(draft.amount, currency) + (ja ? " を記録しました" : " saved"));
      setText("");
      setDraft(null);
      onSaved();
    } catch {
      setError(
        ja
          ? "保存を確認できませんでした。履歴を確認し、未登録の場合はそのまま再試行してください。"
          : "Could not confirm the save. Check history and retry without editing if missing.",
      );
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <form className="tile expense-chat text-sm" onSubmit={review}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <label htmlFor="expense-note" className="flex items-center gap-2 font-semibold">
          <MessageSquareText size={18} className="text-accent" />
          {ja ? "文章で記録" : "Japanese expense entry"}
        </label>
        <span className="text-xs text-muted">{ja ? "支出は1件ずつ" : "One expense at a time"}</span>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          id="expense-note"
          className="min-h-11 min-w-0 flex-1 bg-bg rounded-lg px-3 text-base"
          maxLength={100}
          disabled={pending}
          required
          value={text}
          autoComplete="off"
          placeholder={example}
          onChange={(e) => {
            setText(e.target.value);
            setDraft(null);
            setError("");
          }}
        />
        {!draft && (
          <Button type="submit" disabled={!text.trim()} className="px-3">
            {ja ? "確認" : "Review"} <ArrowRight size={16} />
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-danger">
          {error}
        </p>
      )}
      {draft && (
        <div className="flex flex-wrap gap-3 items-center mt-3" aria-live="polite">
          <span>{draft.txnDate}</span>
          <strong className="text-lg">{formatMoney(draft.amount, currency)}</strong>
          <select
            className="bg-bg rounded-lg px-2 min-h-11 text-base"
            aria-label={ja ? "分類" : "Category"}
            value={draft.categoryCode}
            disabled={pending}
            onChange={(e) => {
              setError("");
              setDraft({ ...draft, categoryCode: e.target.value as CategoryCode });
            }}
          >
            {CATEGORIES.filter((c) => c.code !== "savings").map((c) => (
              <option key={c.code} value={c.code}>
                {c[locale]}
              </option>
            ))}
          </select>
          <div className="ml-auto flex gap-2">
            <Button
              variant="ghost"
              disabled={pending}
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              {ja ? "戻る" : "Back"}
            </Button>
            <Button disabled={pending} onClick={() => void save()}>
              <Check size={16} />
              {pending ? "…" : ja ? "記録する" : "Save"}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
