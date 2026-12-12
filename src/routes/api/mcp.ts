import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/mcp")({
  server: {
    handlers: {
      POST: async ({ request }) =>
        (await import("@/lib/server/expense-mcp.server")).handleExpense(request),
      GET: () => new Response(null, { status: 405, headers: { Allow: "POST" } }),
    },
  },
});
