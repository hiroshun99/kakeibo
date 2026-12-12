// Exercise the actual SQL adapter against an isolated, in-memory database.
import assert from "node:assert/strict";
import { createServer } from "vite";

process.env.DATABASE_URL = "";
process.env.VITE_AUTH_ENABLED = "false";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { getSql, dbSource } = await server.ssrLoadModule("/src/lib/db.ts");
  assert.equal(dbSource, "pglite");
  const sql = await getSql();
  const insert = (db, id, key) => db`
    insert into transactions (id, user_id, category_code, amount, txn_date, source, request_id)
    values (${id}, 'test-user', 'food', 100, '2026-01-01', 'user', ${key})
  `;
  await assert.rejects(sql.transaction(async tx => {
    await insert(tx, "first", "retry");
    await insert(tx, "first", null);
  }), {code:"23505"});
  assert.equal((await sql`select id from transactions`).length, 0);
  await sql.transaction(async tx => {
    await insert(tx, "first", "retry");
    await insert(tx, "second", null);
  });
  await assert.rejects(insert(sql, "duplicate", "retry"), {code:"23505"});
  assert.equal((await sql`select id from transactions`).length, 2);
  console.log("Receipt rollback and duplicate protection passed");
} finally {
  await server.close();
}
