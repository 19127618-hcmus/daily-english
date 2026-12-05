// Creates sample data: 3 classes, 9 lessons, a schedule around today, demo students and some results.
// Usage: npm run seed-demo        (add --reset to delete old classes/lessons first)
import { LESSONS } from "./sample-lessons.mjs";
import { addDays, admin, slugify, studentEmail, todayVN, weekday } from "./lib.mjs";

const sb = admin();
const PASSWORD = "123456";
const today = todayVN();
const ok = (r) => { if (r.error) { console.error(r.error.message); process.exit(1); } return r.data; };

if (process.argv.includes("--reset")) {
  const { data: st } = await sb.from("profiles").select("id").eq("role", "student");
  for (const s of st ?? []) await sb.auth.admin.deleteUser(s.id);
  ok(await sb.from("classes").delete().neq("id", "00000000-0000-0000-0000-000000000000"));
  ok(await sb.from("lessons").delete().neq("id", "00000000-0000-0000-0000-000000000000"));
  console.log("Deleted old data.");
}

const total = (l) => l.qs.reduce((a, q) => a + (q.type === "fill" ? q.ans.length : q.type === "match" ? q.pairs.length : q.type === "drop" ? q.cards.length : q.type === "lines" ? q.names.length - (q.ex ? 1 : 0) : 1), 0);
const ids = {};
for (const l of LESSONS) {
  const row = ok(await sb.from("lessons").insert({ title: l.title, type: l.type, video_url: l.video, questions: l.qs }).select("id").single());
  ids[l.id] = row.id;
}
console.log(`Created ${LESSONS.length} lessons.`);

const CLASSES = [
  { name: "Class 4A", mode: "weekly", days: [2, 4, 6], per_session: 1, roster: ["Minh Anh", "Bảo Ngọc", "Gia Huy", "Khánh Linh", "Đức Minh", "Thảo Vy"], plan: [[["p1"], ["g1"], ["p2"]], ["c1", "g2"], [["c2"], ["p3"], ["g3"]]] },
  { name: "Class 5B", mode: "daily", days: [1, 3, 5], per_session: 1, roster: ["An Nhiên", "Quốc Bảo", "Hà My", "Tuấn Kiệt", "Phương Linh"], plan: [[["g1"], ["p1"], ["c3"]], ["p2"], [["c1"], ["g2"]]] },
  { name: "Class 6C", mode: "weekly", days: [1, 3, 5], per_session: 2, roster: ["Hoàng Nam", "Mai Chi", "Nhật Quang", "Thu Trang"], plan: [[["c3", "g1"], ["c2", "p3"]], ["c1"], [["g2", "g3"]]] },
];
const slots = (c, from, to) => { const o = []; for (let d = from; d <= to; d = addDays(d, 1)) if (c.mode === "daily" || c.days.includes(weekday(d))) o.push(d); return o; };
const creds = [];
for (const c of CLASSES) {
  const cls = ok(await sb.from("classes").insert({ name: c.name, mode: c.mode, days: c.days, per_session: c.per_session }).select("id").single());
  const [past, now, fut] = c.plan;
  const sched = {};
  const pds = slots(c, addDays(today, -21), addDays(today, -1)).slice(-past.length);
  pds.forEach((d, i) => (sched[d] = [...past[i]]));
  if (slots(c, today, today).length) sched[today] = [...now]; else sched[pds.at(-1)].push(...now);
  slots(c, addDays(today, 1), addDays(today, 60)).slice(0, fut.length).forEach((d, i) => (sched[d] = [...fut[i]]));
  ok(await sb.from("schedule").insert(Object.entries(sched).flatMap(([d, ls]) => ls.map((l) => ({ class_id: cls.id, lesson_id: ids[l], open_date: d })))));

  const suffix = slugify(c.name).replace(/^(lop|class)/, "");
  for (const [k, name] of c.roster.entries()) {
    const username = `${slugify(name)}.${suffix}`;
    let uid;
    const r = await sb.auth.admin.createUser({ email: studentEmail(username), password: PASSWORD, email_confirm: true, user_metadata: { full_name: name } });
    if (r.error) { console.warn(`  skipped ${username}: ${r.error.message}`); continue; }
    uid = r.data.user.id;
    ok(await sb.from("profiles").insert({ id: uid, role: "student", full_name: name, username, class_id: cls.id }));
    creds.push(`${c.name}  ${username}`);
    // sample results for lessons opened before today (the first student keeps today's lesson empty)
    const rows = [];
    for (const [d, ls] of Object.entries(sched)) {
      if (d >= today) continue;
      for (const l of ls) {
        const h = [...(username + l)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 0);
        if (k > 0 && h % 10 > 7) continue;
        const t = total(LESSONS.find((x) => x.id === l));
        const s = Math.max(1, Math.round(t * (0.55 + (h % 46) / 100)));
        rows.push({ student_id: uid, lesson_id: ids[l], best_score: Math.min(s, t), last_score: Math.min(s, t), total: t, attempts: 1 + (h % 2) });
      }
    }
    if (rows.length) ok(await sb.from("results").upsert(rows));
  }
}
console.log(`\nDemo students (shared password: ${PASSWORD}):\n  ` + creds.join("\n  "));
