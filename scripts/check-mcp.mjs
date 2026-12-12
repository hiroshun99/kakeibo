import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const client = new Client({ name: "check", version: "1" });
await client.connect(
  new StreamableHTTPClientTransport(
    new URL(
      process.env.KAKEIBO_MCP_TOKEN ? "http://127.0.0.1:3100/mcp" : "http://localhost:3000/api/mcp",
    ),
    {
      requestInit: {
        headers: process.env.KAKEIBO_MCP_TOKEN
          ? { Authorization: "Bearer " + process.env.KAKEIBO_MCP_TOKEN }
          : {},
      },
    },
  ),
);
try {
  console.log((await client.listTools()).tools.map((t) => t.name));
  const res = await client.callTool({
    name: "preview_expense",
    arguments: { text: "昨日スーパーで1,280円" },
  });
  console.log(res.content);
  if (res.isError) process.exitCode = 1;
} finally {
  await client.close();
}
