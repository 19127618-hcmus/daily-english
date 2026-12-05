# Daily English – web app

Web app học tiếng Anh cho học sinh lớp 4–6: **Phonics**, **Cambridge**, **Giao tiếp**.
Next.js 16 (App Router) + Supabase (Auth, Postgres, Storage).

## Chạy ở máy

```bash
npm install
npm run migrate        # tạo bảng + RLS trên Supabase (chạy lại an toàn, chỉ chạy file mới)
npm run create-teacher -- email@vd.com "mat-khau-it-nhat-8-ky-tu" "Cô Lan"
npm run seed-demo      # tuỳ chọn: 3 lớp, 9 bài mẫu, học sinh demo (mật khẩu 123456)
npm run dev
```

Biến môi trường: xem `.env.example` (điền vào `.env.local`, không commit).
`SUPABASE_DB_URL` dùng chuỗi **Session pooler** (IPv4) trong Supabase → Connect.

**Cài đặt bắt buộc trên Supabase:** Authentication → Sign In / Providers → tắt **Allow new users to sign up**.
Mọi tài khoản đều do giáo viên tạo trong app (hoặc bằng script), không cho tự đăng ký.

## Đăng nhập

- **Giáo viên:** email + mật khẩu.
- **Học sinh:** tên đăng nhập (vd `minhanh.4a`) + mật khẩu 6 số do giáo viên tạo/đặt lại.
  Bên trong, tên đăng nhập được đổi thành email nội bộ `<tên>@hocsinh.dailyenglish.app`
  (đổi bằng biến `STUDENT_EMAIL_DOMAIN`, không gửi email thật).

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `/hs` | Học sinh: bài cần làm, bài đã mở, lọc theo dạng |
| `/hs/bai/[id]` | Làm bài: video YouTube nhúng + bài tập |
| `/hs/thanh-tich`, `/hs/cai-dat` | Sao/điểm; Cài đặt: ngôn ngữ (Anh/Việt, mặc định Anh) + tự chọn màu (nếu lớp cho phép) |
| `/gv` | Giáo viên: tổng quan các lớp, ai chưa làm bài |
| `/gv/lich` | Lịch giao bài kéo thả: theo thứ cố định hoặc mở từng ngày, nhiều bài/buổi, tự xếp |
| `/gv/bai` | Ngân hàng bài, soạn bài (7 dạng bài tập, tải tranh để nối), xem thử |
| `/gv/lop` | Lớp & học sinh: tạo tài khoản, đặt lại mật khẩu, chuyển lớp, bảng điểm, màu của lớp |

Mã chính:

- `supabase/migrations/` – schema, RLS, bucket ảnh `lesson-images`
- `src/lib/questions.ts` – kiểu bài tập, bản công khai (không đáp án), chấm điểm
- `src/lib/theme.ts` – màu chủ đạo + màu nền (mặc định theo demo của khách, không theo dark mode của máy)
- `src/app/hs/actions.ts`, `src/app/gv/actions.ts` – Server Actions (luôn kiểm tra quyền)
- `src/components/player/` – trình làm bài; `park.ts` là tranh mẫu tự vẽ

## Bảo mật

- Học sinh **không đọc được bảng `lessons`**. Server lấy bài bằng service role sau khi kiểm tra bài
  đã mở cho lớp của em, rồi gửi bài (kèm đáp án) xuống trang làm bài để **chấm từng câu ngay trên máy**,
  không phải chờ mạng. Bài chưa mở thì không gửi gì.
- Điểm lưu vào sổ do **server chấm lại** từ câu trả lời khi nộp (`submitLesson`), không tin điểm từ trình duyệt.
- Học sinh chỉ thấy lịch của lớp mình và chỉ bài đã tới ngày mở (giờ Việt Nam).
- `SUPABASE_SERVICE_ROLE_KEY` (secret key) chỉ dùng ở server.

## Deploy (Vercel)

Import repo, đặt **Root Directory = `web`**, **Function Region = Tokyo (hnd1)** (cùng vùng với Supabase).
Thêm 3 biến (nhận cả 2 kiểu tên):
`NEXT_PUBLIC_SUPABASE_URL` hoặc `SUPABASE_URL`; `NEXT_PUBLIC_SUPABASE_ANON_KEY` hoặc `SUPABASE_PUBLISHABLE_KEY`;
`SUPABASE_SERVICE_ROLE_KEY` hoặc `SUPABASE_SECRET_KEY`. Thêm/sửa biến xong phải **Redeploy**. Trước khi bàn giao, xoá dữ liệu demo: `npm run seed-demo -- --reset` sẽ xoá
lớp/bài/học sinh cũ rồi tạo lại dữ liệu mẫu. Nếu không cần mẫu, xoá trực tiếp trong Supabase.
