// Sun + 3 P-C-S blocks (Phonics, Cambridge, Speaking) "bouncing": tilted, at different heights, with sparkles.
// Shared by the login page, the student home page and the share image (plain SVG string).
export const MASCOT_VIEWBOX = "0 0 240 215";

const block = (cx: number, cy: number, r: number, fill: string, ch: string) =>
  `<g transform="translate(${cx} ${cy}) rotate(${r})">` +
  `<rect x="-21" y="-17" width="42" height="42" rx="10" fill="#3b2f4f" opacity=".18"/>` + // drop shadow
  `<rect x="-21" y="-21" width="42" height="42" rx="10" fill="${fill}" stroke="#3b2f4f" stroke-width="3"/>` +
  `<rect x="-14" y="-15" width="12" height="5" rx="2.5" fill="#fff" opacity=".45"/>` + // highlight
  `<text y="9" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="26" text-anchor="middle">${ch}</text></g>`;

const sparkle = (x: number, y: number, s: number, c: string) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" fill="${c}"/>`;

export const MASCOT_INNER =
  // the sun tilts its head a little, for fun
  `<g transform="translate(122 80) rotate(-8)">` +
  `<g stroke="#ffcf33" stroke-width="7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315]
    .map((a) => `<path d="M0 -55v-10" transform="rotate(${a})"/>`)
    .join("")}</g>` +
  `<circle r="44" fill="#ffcf33" stroke="#3b2f4f" stroke-width="3"/>` +
  `<circle cx="-15" cy="-7" r="5" fill="#3b2f4f"/><circle cx="-13.5" cy="-8.5" r="1.6" fill="#fff"/>` +
  `<path d="M10 -7q6 -6 12 0" stroke="#3b2f4f" stroke-width="4" fill="none" stroke-linecap="round"/>` + // wink
  `<circle cx="-25" cy="9" r="7" fill="#ff9cb5" opacity=".75"/><circle cx="26" cy="9" r="7" fill="#ff9cb5" opacity=".75"/>` +
  `<path d="M-15 11q15 19 30 0z" fill="#3b2f4f"/><path d="M-7 18q7 5 14 0" fill="#ff7a93"/>` + // big smile
  `</g>` +
  // motion lines
  `<g stroke="#3b2f4f" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none">` +
  `<path d="M14 150q-6 8-2 18M22 140q-5 5-3 11"/><path d="M231 118q6 7 3 16M224 110q5 4 4 10"/></g>` +
  block(46, 166, -16, "#f0477c", "P") +
  block(122, 184, 7, "#1f8ef0", "C") +
  block(204, 146, 17, "#f59500", "S") +
  sparkle(30, 36, 0.9, "#f59500") + sparkle(212, 40, 0.7, "#f0477c") + sparkle(84, 138, 0.55, "#1f8ef0") + sparkle(168, 196, 0.6, "#ffcf33");

export const MASCOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MASCOT_VIEWBOX}">${MASCOT_INNER}</svg>`;
