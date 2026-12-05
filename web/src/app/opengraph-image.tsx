import { ImageResponse } from "next/og";
import { MASCOT_SVG } from "@/lib/mascot";

// Ảnh xem trước khi chia sẻ link (Zalo, Facebook, Messenger…): 1200×630
export const alt = "Daily English: Phonics, Cambridge, Speaking";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";


const TAGS: [string, string][] = [["Phonics", "#a85e79"], ["Cambridge", "#4f73a8"], ["Speaking", "#9a7432"]];

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#eee9f8", padding: "0 70px", gap: 40 }}>
        <img src={`data:image/svg+xml;base64,${Buffer.from(MASCOT_SVG).toString("base64")}`} width={420} height={376} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 88, fontWeight: 800, color: "#3b2f4f", letterSpacing: -2 }}>Daily English</div>
          <div style={{ fontSize: 38, color: "#665587" }}>Learn English every day</div>
          <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
            {TAGS.map(([t, c], i) => (
              <div key={t} style={{ display: "flex", padding: "10px 22px", background: "#fff", border: "4px solid #3b2f4f", borderRadius: 20, fontSize: 30, transform: `rotate(${[-4, 3, -2][i]}deg) translateY(${[0, 8, -4][i]}px)`, fontWeight: 800, color: c }}>{t}</div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
