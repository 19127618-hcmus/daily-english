// Ngày theo giờ Việt Nam, dạng YYYY-MM-DD
export const TZ = "Asia/Ho_Chi_Minh";
export const todayVN = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });

import type { Lang } from "./i18n";

const WD_ = { vi: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
const WDF_ = {
  vi: ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Tên thứ ngắn / đầy đủ theo ngôn ngữ (0 = Chủ nhật). */
export const wd = (lang: Lang) => WD_[lang];
export const wdf = (lang: Lang) => WDF_[lang];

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
export const shortD = (s: string, lang: Lang) => {
  const d = parseD(s);
  return lang === "vi" ? `${d.getUTCDate()}/${d.getUTCMonth() + 1}` : `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
export const fmtD = (s: string, lang: Lang) => `${WDF_[lang][parseD(s).getUTCDay()]}, ${shortD(s, lang)}`;

/** Các ngày mở bài trong khoảng [from, to] theo chế độ của lớp. */
export function slotDates(c: { mode: string; days: number[] }, from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) if (c.mode === "daily" || c.days.includes(weekday(d))) out.push(d);
  return out;
}
