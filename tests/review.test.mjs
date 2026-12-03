import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("weekly review uses partner membership, shared tasks and a half-open UTC week", async () => {
  const db = await PGlite.create();
  try {
    await db.exec(`
      create schema auth;
      create role authenticated;
      create role anon;
      create function auth.uid() returns text language sql as
        $$ select current_setting('test.uid', true) $$;
      create table app_users (id text, display_name text, slot text);
      create table tasks (owner_id text, due_at timestamptz, visibility text, approval_status text, status text);
      create table fines (user_id text, created_at timestamptz, status text);
      grant usage on schema auth to authenticated;
      grant select on all tables in schema public to authenticated;
      insert into app_users values ('a','Ada','partner_a'),('b','Bo','partner_b');
      insert into tasks values
        ('a','2026-11-30 00:00Z','partner','approved','done'),
        ('a','2026-12-06 23:59Z','partner','approved','pending'),
        ('a','2026-12-07 00:00Z','partner','approved','done'),
        ('a','2026-12-03 01:00Z','personal','approved','done'),
        ('a','2026-12-03 01:00Z','partner','pending','done');
      insert into fines values ('a','2026-12-01 00:00Z','paid_pending_proof'),
        ('a','2026-12-02 00:00Z','paid_approved');
    `);
    const migration = new URL("../supabase/migrations/0011_partner_weekly_review.sql", import.meta.url);
    await db.exec(await readFile(migration, "utf8"));
    const query = "select * from partner_weekly_review('2026-11-30')";
    await db.exec("set role anon");
    await assert.rejects(db.query(query), /permission denied/);
    await db.exec("reset role; set role authenticated; set test.uid = 'unseeded'");
    assert.deepEqual((await db.query(query)).rows, []);
    await db.exec("set test.uid = 'a'; set timezone = 'America/New_York'");
    const { rows } = await db.query(query);
    assert.deepEqual(rows.map(r => [r.display_name, Number(r.due), Number(r.done),
      Number(r.fines_issued), Number(r.awaiting_proof_review)]), [
      ["Ada", 2, 1, 2, 1], ["Bo", 0, 0, 0, 0],
    ]);
  } finally {
    await db.close();
  }
});
