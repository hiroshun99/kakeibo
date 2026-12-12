import { useState } from "react";
import { MessageSquareText, ArrowRight, Check } from "lucide-react";
import { CATEGORIES } from "@/lib/kakeibo/categories";
import { Button } from "./ui/button";
import { useI18n } from "./locale";
import { toast } from "sonner";

type Draft = {
  draftId: string;
  txnDate: string;
  display: string;
  categoryCode: string;
  memo: string;
};
async function call<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const [{ Client }, { StreamableHTTPClientTransport }] = await Promise.all([
    import("@modelcontextprotocol/sdk/client/index.js"),
    import("@modelcontextprotocol/sdk/client/streamableHttp.js"),
  ]);
  const client = new Client({ name: "kakeibo-ui", version: "0.1.0" });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL("/api/mcp", location.origin)));
    const res = await client.callTool({ name, arguments: args });
    const block = (res.content as { text: string }[])[0];
    const data = JSON.parse(block.text);
    if (res.isError) throw Error(data.error);
    return data;
  } finally {
    await client.close();
  }
}
export function ExpenseChat({ onSaved }: { onSaved: () => void }) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { locale } = useI18n();
  const ja = locale === "ja";
  async function run(save: boolean, categoryCode?: string) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      if (save && draft) {
        const res = await call<{ saved: boolean }>("confirm_expense", {
          draftId: draft.draftId,
          confirmed: true,
        });
        if (!res.saved) throw Error();
        toast.success(draft.display + (ja ? " を記録しました" : " saved"));
        setText("");
        setDraft(null);
        onSaved();
      } else {
        setDraft(null);
        setDraft(await call<Draft>("preview_expense", { text, categoryCode }));
      }
    } catch (e) {
      setDraft(null);
      setError(
        save
          ? "保存結果を履歴で確認してください。"
          : e instanceof SyntaxError
            ? "読み取れませんでした。入力内容を確認してください。"
            : (e as Error).message || "接続できませんでした。",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form
      className="tile expense-chat text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft) void run(false);
      }}
    >
      <label htmlFor="expense-note" className="flex items-center gap-2 font-semibold">
        <MessageSquareText size={18} className="text-accent" />
        {ja ? "文章で記録" : "Japanese expense entry"}
        <small className="text-muted font-normal">MCP · Preview</small>
      </label>
      <div className="mt-3 flex gap-2">
        <input
          id="expense-note"
          className="min-h-11 min-w-0 flex-1 bg-bg rounded-lg px-3"
          maxLength={100}
          disabled={pending}
          required
          value={text}
          placeholder="例：昨日スーパーで1,280円"
          onChange={(e) => {
            setText(e.target.value);
            setDraft(null);
            setError("");
          }}
        />
        {!draft && (
          <Button type="submit" disabled={!text.trim() || pending}>
            {pending ? "…" : ja ? "確認" : "Review"}
            <ArrowRight size={16} />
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
          <strong className="text-lg">{draft.display}</strong>
          <select
            className="bg-bg rounded-lg p-2"
            aria-label={ja ? "分類" : "Category"}
            value={draft.categoryCode}
            disabled={pending}
            onChange={(e) => void run(false, e.target.value)}
          >
            {CATEGORIES.filter((c) => c.code !== "savings").map((c) => (
              <option key={c.code} value={c.code}>
                {c[locale]}
              </option>
            ))}
          </select>
          <Button
            className="ml-auto"
            variant="ghost"
            disabled={pending}
            onClick={() => setDraft(null)}
          >
            {ja ? "戻る" : "Back"}
          </Button>
          <Button disabled={pending} onClick={() => void run(true)}>
            <Check size={16} />
            {ja ? "記録する" : "Save"}
          </Button>
        </div>
      )}
    </form>
  );
}
