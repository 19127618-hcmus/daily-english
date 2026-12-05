// Creates (or updates) a teacher account.
// Usage: npm run create-teacher -- teacher@example.com "Password123" "Ms Lan"
import { admin } from "./lib.mjs";

const [email, password, name = "Teacher"] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-teacher -- teacher@example.com "password-at-least-8-chars" "Ms Lan"');
  process.exit(1);
}
const sb = admin();
let id;
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
if (error) {
  // the account already exists → find it and update the password
  const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
  const u = list?.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
  if (!u) { console.error(error.message); process.exit(1); }
  id = u.id;
  await sb.auth.admin.updateUserById(id, { password });
  console.log("Account already exists; password has been reset.");
} else id = data.user.id;
const { error: e2 } = await sb.from("profiles").upsert({ id, role: "teacher", full_name: name });
if (e2) { console.error(e2.message); process.exit(1); }
console.log(`Teacher ${email} (${name}) is ready.`);
