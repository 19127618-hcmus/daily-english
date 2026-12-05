"use client";
import { useTr } from "@/components/Lang";

// Hiện ngay khi bấm chuyển trang, trong lúc server đang lấy dữ liệu
export default function Loading() {
  const tr = useTr();
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="dots"><i /><i /><i /></span>
      {tr("Loading…", "Đang tải…")}
    </div>
  );
}
