// Ngày theo giờ Việt Nam, dạng YYYY-MM-DD
export const TZ = "Asia/Ho_Chi_Minh";
export const todayVN = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });

export const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const WDF = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

const pad = (n: number) => String(n).padStart(2, "0");
// Tính toán ngày bằng UTC để không lệch múi giờ
export const parseD = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
export const keyD = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const addDays = (s: string, n: number) => {
  const d = parseD(s);
  d.setUTCDate(d.getUTCDate() + n);
  return keyD(d);
};
/** Số ngày từ a đến b (b - a). */
export const diffDays = (a: string, b: string) => Math.round((parseD(b).getTime() - parseD(a).getTime()) / 864e5);
export const weekday = (s: string) => parseD(s).getUTCDay();
export const fmtD = (s: string) => {
  const d = parseD(s);
  return `${WDF[d.getUTCDay()]}, ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
};
export const shortD = (s: string) => {
  const d = parseD(s);
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
};

/** Các ngày mở bài trong khoảng [from, to] theo chế độ của lớp. */
export function slotDates(c: { mode: string; days: number[] }, from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) if (c.mode === "daily" || c.days.includes(weekday(d))) out.push(d);
  return out;
}
