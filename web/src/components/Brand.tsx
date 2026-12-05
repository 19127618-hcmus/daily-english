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
  return (
    <svg viewBox="0 0 200 170" aria-hidden {...props}>
      <g transform="translate(100 80)">
        <g stroke="#ffcf33" strokeWidth="8" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0 -62v-12" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="50" fill="#ffcf33" stroke="#3b2f4f" strokeWidth="3" />
        <circle cx="-17" cy="-6" r="5" fill="#3b2f4f" />
        <circle cx="17" cy="-6" r="5" fill="#3b2f4f" />
        <circle cx="-28" cy="10" r="7" fill="#ff9cb5" opacity=".7" />
        <circle cx="28" cy="10" r="7" fill="#ff9cb5" opacity=".7" />
        <path d="M-16 14q16 16 32 0" stroke="#3b2f4f" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <g fontFamily="Inter,sans-serif" fontWeight="800" fontSize="26" textAnchor="middle">
        <rect x="6" y="122" width="40" height="40" rx="9" fill="#f0477c" stroke="#3b2f4f" strokeWidth="3" />
        <text x="26" y="152" fill="#fff">A</text>
        <rect x="80" y="128" width="40" height="40" rx="9" fill="#1f8ef0" stroke="#3b2f4f" strokeWidth="3" />
        <text x="100" y="158" fill="#fff">B</text>
        <rect x="154" y="120" width="40" height="40" rx="9" fill="#f59500" stroke="#3b2f4f" strokeWidth="3" />
        <text x="174" y="150" fill="#fff">C</text>
      </g>
    </svg>
  );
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
    <span className="stars" aria-label={`${n} sao`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} on={i < n} />
      ))}
    </span>
  );
}
