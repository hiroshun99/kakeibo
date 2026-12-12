// Optional loopback relay for an authenticated HTTPS reverse proxy. Never expose Vite.
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
const token = process.env.KAKEIBO_MCP_TOKEN;
if (!token || token.length < 32)
  throw Error("Set KAKEIBO_MCP_TOKEN to a random secret of at least 32 characters.");
const expected = Buffer.from("Bearer " + token);
createServer(async (req, res) => {
  const end = (status) => res.writeHead(status).end();
  if (req.url !== "/mcp" || req.headers.origin) return end(403);
  const got = Buffer.from(req.headers.authorization ?? "");
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) {
    res.setHeader("WWW-Authenticate", "Bearer");
    return end(401);
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return end(405);
  }
  if (!req.headers["content-type"]?.startsWith("application/json")) return end(415);
  try {
    let size = 0;
    const chunks = [];
    for await (const part of req) {
      size += part.length;
      if (size > 16384) return end(413);
      chunks.push(part);
    }
    const headers = {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    };
    if (req.headers["mcp-protocol-version"])
      headers["mcp-protocol-version"] = req.headers["mcp-protocol-version"];
    const response = await fetch("http://127.0.0.1:3000/api/mcp", {
      method: "POST",
      body: Buffer.concat(chunks),
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (response.status >= 500) return end(502);
    res.writeHead(response.status, {
      "content-type": "application/json",
      "cache-control": "no-store",
    });
    res.end(await response.text());
  } catch {
    return end(502);
  }
}).listen(3100, "127.0.0.1");
