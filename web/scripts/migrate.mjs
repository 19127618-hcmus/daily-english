// Chạy các file SQL trong supabase/migrations theo thứ tự, mỗi file một lần.
// Dùng: npm run migrate   (cần SUPABASE_DB_URL trong .env.local)
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("Thiếu SUPABASE_DB_URL trong .env.local");
  process.exit(1);
}
const dir = path.join(import.meta.dirname, "..", "supabase", "migrations");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
await client.query("create table if not exists public._migrations (name text primary key, run_at timestamptz default now())");
await client.query("revoke all on public._migrations from anon, authenticated");
const done = new Set((await client.query("select name from public._migrations")).rows.map((r) => r.name));
for (const f of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(f)) continue;
  process.stdout.write(`→ ${f} … `);
  await client.query("begin");
  try {
    await client.query(await readFile(path.join(dir, f), "utf8"));
    await client.query("insert into public._migrations(name) values ($1)", [f]);
    await client.query("commit");
    console.log("xong");
  } catch (e) {
    await client.query("rollback");
    console.log("LỖI");
    console.error(e.message);
    process.exit(1);
  }
}
await client.end();
console.log("Database đã cập nhật.");
