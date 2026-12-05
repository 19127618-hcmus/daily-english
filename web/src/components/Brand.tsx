import { MASCOT_INNER, MASCOT_VIEWBOX } from "@/lib/mascot";
import { MAX_STARS } from "@/lib/questions";

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="13" fill="var(--brand)" />
      <circle cx="20" cy="20" r="9" fill="#ffcf33" />
      <g stroke="#ffcf33" strokeWidth="3" strokeLinecap="round">
        <path d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.8 2.8M28.5 28.5l2.8 2.8M8.7 31.3l2.8-2.8M28.5 11.5l2.8-2.8" />
      </g>
      <circle cx="17" cy="19" r="1.4" fill="#3b2f4f" />
      <circle cx="23" cy="19" r="1.4" fill="#3b2f4f" />
      <path d="M16.5 22.5q3.5 3 7 0" stroke="#3b2f4f" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export function Mascot(props: React.SVGProps<SVGSVGElement>) {
  // The content is a static SVG string we wrote (lib/mascot.ts), with no user data
  return <svg viewBox={MASCOT_VIEWBOX} aria-hidden {...props} dangerouslySetInnerHTML={{ __html: MASCOT_INNER }} />;
}

export function Star({ on, size }: { on: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path
        d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z"
        fill={on ? "#ffcf33" : "var(--line)"}
        stroke={on ? "#e0a800" : "none"}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="stars" aria-label={`${n}/${MAX_STARS} ★`}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <Star key={i} on={i < n} />
      ))}
    </span>
  );
}
