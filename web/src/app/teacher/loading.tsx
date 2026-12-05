"use client";
import { useTr } from "@/components/Lang";

// Shown right after navigating, while the server is loading data
export default function Loading() {
  const tr = useTr();
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="dots"><i /><i /><i /></span>
      {tr("Loading…", "Đang tải…")}
    </div>
  );
}
