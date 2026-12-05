// Exercise data types, the "public" version sent to students (no answers) and the marking functions.
// Shared by server and client.

export type LessonType = "phonics" | "cambridge" | "communication";

export type Spot = { x: number; y: number; a: string };

export type Question =
  | { type: "mcq" | "listen"; q: string; say?: string; opts: string[]; ans: number }
  | { type: "fill"; q: string; ans: string[] }
  | { type: "order"; q: string; ans: string }
  | { type: "match"; q: string; pairs: [string, string][] }
  | { type: "drop"; q: string; cards: [string, string][] }
  | {
      type: "lines";
      q: string;
      scene?: "park";
      img?: string;
      h: number;
      names: string[];
      ex: string | null;
      spots: Spot[];
      say?: string;
    };

export type QType = Question["type"];

export type PublicQuestion =
  | { type: "mcq" | "listen"; q: string; say?: string; opts: string[] }
  | { type: "fill"; q: string; blanks: number }
  | { type: "order"; q: string; words: string[] }
  | { type: "match"; q: string; left: string[]; right: string[] }
  | { type: "drop"; q: string; pics: string[]; bank: string[] }
  | {
      type: "lines";
      q: string;
      scene?: "park";
      img?: string;
      h: number;
      names: string[];
      ex: string | null;
      exSpot: number;
      spots: { x: number; y: number }[];
      say?: string;
    };

// A student's answer state
export type AnswerState = {
  pick?: number; // mcq / listen
  v?: string[]; // fill
  seq?: number[]; // order: indexes into words
  m?: Record<string, number | string>; // match: left→right position; drop: card→word; lines: name→spot
};

// en = English name, vi = Vietnamese name
// icon: a name from components/Icons, shown on lesson cards
export const TYPES: Record<LessonType, { en: string; vi: string; c: string; icon: string }> = {
  phonics: { en: "Phonics", vi: "Phonics", c: "ph", icon: "letters" },
  cambridge: { en: "Cambridge", vi: "Cambridge", c: "ca", icon: "cap" },
  communication: { en: "Communication", vi: "Giao tiếp", c: "co", icon: "chat" },
};

// [English, Vietnamese] — usage: tr(...QT[type])
export const QT: Record<QType, [string, string]> = {
  mcq: ["Multiple choice", "Trắc nghiệm"],
  listen: ["Listen & choose", "Nghe & chọn"],
  fill: ["Fill in the blanks", "Điền từ"],
  match: ["Match words", "Nối từ"],
  order: ["Order the sentence", "Sắp xếp câu"],
  drop: ["Drag words to pictures", "Kéo từ vào hình"],
  lines: ["Listen & match pictures", "Nghe & nối hình"],
};

export const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

/** Seeded shuffle (server and client get the same order). */
export function shuffleIdx(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed % 233280 || 7;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // avoid a shuffle that leaves the original order
  if (n > 1 && a.every((v, i) => v === i)) a.push(a.shift()!);
  return a;
}

export const seedOf = (lessonId: string, idx: number) => hash(`${lessonId}:${idx}`);

export const norm = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const isPic = (s: string) => /\p{Extended_Pictographic}/u.test(s) && s.length <= 4;

export const fillOk = (ans: string, v: string | undefined) => ans.split("|").some((x) => norm(x) === norm(v));

export function points(q: Question): number {
  switch (q.type) {
    case "fill":
      return q.ans.length;
    case "match":
      return q.pairs.length;
    case "drop":
      return q.cards.length;
    case "lines":
      return q.names.length - (q.ex ? 1 : 0);
    default:
      return 1;
  }
}

export const totalPoints = (qs: Question[]) => qs.reduce((a, q) => a + points(q), 0);

export function toPublic(q: Question, seed: number): PublicQuestion {
  switch (q.type) {
    case "mcq":
    case "listen":
      return { type: q.type, q: q.q, say: q.say, opts: q.opts };
    case "fill":
      return { type: "fill", q: q.q, blanks: q.ans.length };
    case "order": {
      const w = q.ans.split(" ");
      return { type: "order", q: q.q, words: shuffleIdx(w.length, seed).map((i) => w[i]) };
    }
    case "match": {
      const perm = shuffleIdx(q.pairs.length, seed);
      return { type: "match", q: q.q, left: q.pairs.map((p) => p[0]), right: perm.map((i) => q.pairs[i][1]) };
    }
    case "drop": {
      const perm = shuffleIdx(q.cards.length, seed);
      return { type: "drop", q: q.q, pics: q.cards.map((c) => c[0]), bank: perm.map((i) => q.cards[i][1]) };
    }
    case "lines":
      return {
        type: "lines",
        q: q.q,
        scene: q.scene,
        img: q.img,
        h: q.h,
        names: q.names,
        ex: q.ex,
        exSpot: q.ex ? q.spots.findIndex((s) => s.a === q.ex) : -1,
        spots: q.spots.map(({ x, y }) => ({ x, y })),
        say: q.say,
      };
  }
}

/** Correct answer for each item, used to colour green/red after checking. */
export type Reveal =
  | { type: "mcq" | "listen"; ans: number }
  | { type: "fill"; ans: string[] }
  | { type: "order"; ans: string }
  | { type: "match"; perm: number[]; pairs: [string, string][] }
  | { type: "drop"; ans: string[] }
  | { type: "lines"; spotOf: Record<string, number> };

export function reveal(q: Question, seed: number): Reveal {
  switch (q.type) {
    case "mcq":
    case "listen":
      return { type: q.type, ans: q.ans };
    case "fill":
      return { type: "fill", ans: q.ans };
    case "order":
      return { type: "order", ans: q.ans };
    case "match":
      return { type: "match", perm: shuffleIdx(q.pairs.length, seed), pairs: q.pairs };
    case "drop":
      return { type: "drop", ans: q.cards.map((c) => c[1]) };
    case "lines":
      return { type: "lines", spotOf: Object.fromEntries(q.names.map((n) => [n, q.spots.findIndex((s) => s.a === n)])) };
  }
}

export function grade(q: Question, st: AnswerState, seed: number): number {
  const m = st.m ?? {};
  switch (q.type) {
    case "mcq":
    case "listen":
      return st.pick === q.ans ? 1 : 0;
    case "fill":
      return q.ans.filter((a, j) => fillOk(a, st.v?.[j])).length;
    case "order": {
      const w = (toPublic(q, seed) as { words: string[] }).words;
      return norm((st.seq ?? []).map((i) => w[i]).join(" ")) === norm(q.ans) ? 1 : 0;
    }
    case "match": {
      const perm = shuffleIdx(q.pairs.length, seed);
      return q.pairs.filter((_, i) => m[i] !== undefined && perm[Number(m[i])] === i).length;
    }
    case "drop":
      return q.cards.filter((c, i) => m[i] === c[1]).length;
    case "lines":
      return q.names.filter((n) => n !== q.ex && q.spots[Number(m[n])]?.a === n).length;
  }
}

/** Most stars one lesson can earn. */
export const MAX_STARS = 5;

/** Stars for a score: 90%+ → 5, 70%+ → 4, 50%+ → 3, 30%+ → 2, otherwise 1 (any finished attempt earns one). */
export const stars = (s: number, t: number) => {
  if (!t) return 0;
  const p = s / t;
  return p >= 0.9 ? 5 : p >= 0.7 ? 4 : p >= 0.5 ? 3 : p >= 0.3 ? 2 : 1;
};

/** Validate exercises entered by a teacher; returns the valid ones. */
export function sanitizeQuestions(input: unknown): Question[] {
  if (!Array.isArray(input)) return [];
  const out: Question[] = [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  for (const raw of input as Record<string, unknown>[]) {
    const t = raw?.type;
    if (t === "mcq" || t === "listen") {
      const opts = (Array.isArray(raw.opts) ? raw.opts : []).map(str);
      const ans = Number(raw.ans);
      const keep = opts.map((o, i) => [o, i] as const).filter(([o]) => o);
      if (keep.length < 2) continue;
      const q = str(raw.q);
      const say = str(raw.say);
      if (t === "mcq" && !q) continue;
      if (t === "listen" && !say) continue;
      out.push({ type: t, q: q || "Listen and choose the right answer", say: say || undefined, opts: keep.map(([o]) => o), ans: Math.max(0, keep.findIndex(([, i]) => i === ans)) });
    } else if (t === "fill") {
      const q = str(raw.q);
      const ans = (Array.isArray(raw.ans) ? raw.ans : []).map(str).filter(Boolean);
      if (!q.includes("___") || ans.length !== q.split("___").length - 1) continue;
      out.push({ type: "fill", q, ans });
    } else if (t === "order") {
      const ans = str(raw.ans).replace(/\s+/g, " ");
      if (ans.split(" ").length < 2) continue;
      out.push({ type: "order", q: str(raw.q) || "Put the words in order", ans });
    } else if (t === "match" || t === "drop") {
      const key = t === "match" ? "pairs" : "cards";
      const list = (Array.isArray(raw[key]) ? (raw[key] as unknown[]) : [])
        .map((p) => (Array.isArray(p) ? [str(p[0]), str(p[1])] : ["", ""]) as [string, string])
        .filter(([a, b]) => a && b);
      if (list.length < 2) continue;
      if (t === "match") out.push({ type: "match", q: str(raw.q) || "Match the words", pairs: list });
      else out.push({ type: "drop", q: str(raw.q) || "Drag each word to the right picture", cards: list });
    } else if (t === "lines") {
      const spots = (Array.isArray(raw.spots) ? (raw.spots as Record<string, unknown>[]) : [])
        .map((s) => ({ x: Math.min(1, Math.max(0, Number(s.x))), y: Math.min(1, Math.max(0, Number(s.y))), a: str(s.a) }))
        .filter((s) => Number.isFinite(s.x) && Number.isFinite(s.y));
      const names = [...new Set(spots.map((s) => s.a).filter(Boolean))];
      const scene = raw.scene === "park" ? "park" : undefined;
      const img = str(raw.img);
      if (names.length < 2 || (!scene && !/^https:\/\//.test(img))) continue;
      const exName = typeof raw.ex === "string" && names.includes(raw.ex) ? raw.ex : null;
      out.push({
        type: "lines",
        q: str(raw.q) || "Listen and draw lines from the names to the picture. There is one example.",
        scene,
        img: scene ? undefined : img,
        h: Math.round(Math.min(1600, Math.max(200, Number(raw.h) || 460))),
        names,
        ex: exName,
        spots,
        say: str(raw.say) || undefined,
      });
    }
  }
  return out;
}
