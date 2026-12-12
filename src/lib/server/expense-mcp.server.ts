import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { loadHome, createTransaction } from "./kakeibo";
import { parseExpense } from "../kakeibo/natural";
import { CATEGORIES, categoryLabel } from "../kakeibo/categories";
import { formatMoney } from "../kakeibo/money";
import type { CategoryCode } from "../kakeibo/types";

const drafts = new Map<
  string,
  { entry: ReturnType<typeof parseExpense>; expires: number; currency: string }
>();
const codes = CATEGORIES.map((c) => c.code).filter((c) => c !== "savings");
function result(data: Record<string, unknown>, isError = false) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }], isError };
}
export async function handleExpense(request: Request) {
  const host = request.headers.get("host") || "";
  const origin = request.headers.get("origin");
  if (
    !import.meta.env.DEV ||
    process.env.DATABASE_URL ||
    process.env.VITE_AUTH_ENABLED !== "false" ||
    !/^(localhost|127\.0\.0\.1):3000$/.test(host) ||
    (origin && origin !== "http://" + host)
  )
    return new Response(null, { status: 403 });
  const server = new McpServer({ name: "kakeibo-preview", version: "0.1.0" });
  server.registerTool(
    "preview_expense",
    {
      description:
        "日本語の支出1件を下書きにする。ユーザーの発言を渡す。必要なら金額を数字に直し、店名の数字を省く。日付省略は今日。分類を修正する場合はcategoryCodeを指定。日付・金額・分類・メモを見せ、確認を待つ。",
      inputSchema: {
        text: z.string().trim().min(1).max(100),
        categoryCode: z.enum(codes).optional(),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ text, categoryCode }) => {
      const home = await loadHome({ data: {} });
      const currency = home.profile.currency;
      let entry;
      try {
        entry = parseExpense(text, home.todayYmd, currency);
      } catch (e) {
        return result({ error: (e as Error).message }, true);
      }
      if (categoryCode) entry.categoryCode = categoryCode as CategoryCode;
      for (const [key, d] of drafts) if (d.expires <= Date.now()) drafts.delete(key);
      if (drafts.size >= 256)
        return result({ error: "下書きが多すぎます。5分後にお試しください。" }, true);
      const draftId = crypto.randomUUID();
      drafts.set(draftId, { entry, currency, expires: Date.now() + 300000 });
      return result({
        ...entry,
        currency,
        display: formatMoney(entry.amount, currency),
        category: categoryLabel(entry.categoryCode, home.profile.locale),
        draftId,
        expiresInSeconds: 300,
      });
    },
  );
  server.registerTool(
    "confirm_expense",
    {
      description:
        "直前の下書きについて本人が明示的に了承した後だけ、5分以内に1回呼ぶ。自動再試行しない。",
      inputSchema: { draftId: z.string().uuid(), confirmed: z.literal(true) },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ draftId }) => {
      const draft = drafts.get(draftId);
      drafts.delete(draftId);
      if (!draft || draft.expires <= Date.now())
        return result({ error: "期限切れか処理済みです。履歴を確認してください。" }, true);
      const home = await loadHome({ data: {} });
      if (home.profile.currency !== draft.currency)
        return result({ error: "通貨が変更されました。" }, true);
      const { id } = await createTransaction({ data: { ...draft.entry, requestId: draftId } });
      return result({ id, saved: true });
    },
  );
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
