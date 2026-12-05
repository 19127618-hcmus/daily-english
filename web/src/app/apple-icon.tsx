import { ImageResponse } from "next/og";

// Home-screen icon when the site is added on iPhone/iPad (PNG 180×180)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#8068b4"/><circle cx="20" cy="20" r="9.5" fill="#ffcf33"/><g stroke="#ffcf33" stroke-width="3" stroke-linecap="round"><path d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.8 2.8M28.5 28.5l2.8 2.8M8.7 31.3l2.8-2.8M28.5 11.5l2.8-2.8"/></g><circle cx="16.8" cy="18.6" r="1.6" fill="#3b2f4f"/><circle cx="23.2" cy="18.6" r="1.6" fill="#3b2f4f"/><path d="M16.2 22.4q3.8 3.2 7.6 0" stroke="#3b2f4f" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;

export default function AppleIcon() {
  return new ImageResponse(<img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={180} height={180} alt="" />, size);
}
