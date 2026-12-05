"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Ô chọn cách sắp xếp gọn: đổi lựa chọn thì chuyển tới URL tương ứng. */
export function SortSelect({ label, value, options }: { label: string; value: string; options: { href: string; key: string; label: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={`sortsel ${pending ? "spin" : ""}`}>
      <span className="sr">{label}</span>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" /></svg>
      <select value={value} onChange={(e) => { const o = options.find((x) => x.key === e.target.value); if (o) start(() => router.push(o.href, { scroll: false })); }}>
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    </label>
  );
}
