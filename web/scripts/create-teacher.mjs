// Tạo (hoặc cập nhật) tài khoản giáo viên.
// Dùng: npm run create-teacher -- email@vd.com "MatKhau123" "Cô Lan"
import { admin } from "./lib.mjs";

const [email, password, name = "Cô giáo"] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Cách dùng: npm run create-teacher -- email@vd.com "matkhau-it-nhat-8-ky-tu" "Cô Lan"');
  process.exit(1);
}
const sb = admin();
let id;
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
if (error) {
  // đã có tài khoản → tìm và cập nhật mật khẩu
  const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
  const u = list?.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
  if (!u) { console.error(error.message); process.exit(1); }
  id = u.id;
  await sb.auth.admin.updateUserById(id, { password });
  console.log("Tài khoản đã tồn tại, đã đặt lại mật khẩu.");
} else id = data.user.id;
const { error: e2 } = await sb.from("profiles").upsert({ id, role: "teacher", full_name: name });
if (e2) { console.error(e2.message); process.exit(1); }
console.log(`Giáo viên: ${email} (${name}) đã sẵn sàng.`);
