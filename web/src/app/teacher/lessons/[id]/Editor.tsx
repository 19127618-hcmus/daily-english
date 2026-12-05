"use client";
import { useTr } from "@/components/Lang";
import { pl, type Tr } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import type { LessonRow } from "@/lib/data";
import { QT, TYPES, type LessonType, type QType, type Question, type Spot } from "@/lib/questions";
import { parseYouTube } from "@/lib/youtube";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { PDF_BUCKET, PDF_MAX_BYTES, materialOf, type MaterialKind } from "@/lib/material";
import { deleteLesson, saveLesson } from "../../actions";

type Draft = {
  type: QType;
  q: string;
  say?: string;
  opts?: string[];
  ans?: number | string;
  ansT?: string;
  pairsT?: string;
  cardsT?: string;
  scene?: "park";
  img?: string;
  iw?: number;
  ih?: number;
  h?: number;
  spots?: Spot[];
  exFirst?: boolean;
};

const blank = (t: QType, tr: Tr): Draft =>
  ({
    mcq: { type: "mcq", q: "", opts: ["", "", "", ""], ans: 0 },
    listen: { type: "listen", q: tr("Listen and choose the correct answer", "Nghe và chọn đáp án đúng"), say: "", opts: ["", "", ""], ans: 0 },
    fill: { type: "fill", q: "", ansT: "" },
    match: { type: "match", q: tr("Match the words with their meanings", "Nối từ với nghĩa"), pairsT: "" },
    drop: { type: "drop", q: tr("Drag the words to the right pictures", "Kéo từ vào đúng hình"), cardsT: "" },
    order: { type: "order", q: tr("Put the words in the right order", "Sắp xếp thành câu đúng"), ans: "" },
    lines: { type: "lines", q: tr("Listen and draw lines from the names to the people. There is one example.", "Nghe và nối tên với hình. Có một ví dụ."), img: "", spots: [], say: "", exFirst: true },
  })[t] as Draft;

const toDraft = (q: Question): Draft => {
  switch (q.type) {
    case "fill":
      return { type: "fill", q: q.q, ansT: q.ans.join(", ") };
    case "match":
      return { type: "match", q: q.q, pairsT: q.pairs.map((p) => p.join(" = ")).join("\n") };
    case "drop":
      return { type: "drop", q: q.q, cardsT: q.cards.map((p) => p.join(" = ")).join("\n") };
    case "lines":
      return { ...q, exFirst: !!q.ex };
    default:
      return { ...q } as Draft;
  }
};

const lines2pairs = (t = "") => t.split("\n").map((r) => r.split("=").map((s) => s.trim())).filter((p) => p.length === 2);

const toPayload = (d: Draft) => {
  switch (d.type) {
    case "fill":
      return { type: "fill", q: d.q, ans: (d.ansT ?? "").split(",").map((s) => s.trim()).filter(Boolean) };
    case "match":
      return { type: "match", q: d.q, pairs: lines2pairs(d.pairsT) };
    case "drop":
      return { type: "drop", q: d.q, cards: lines2pairs(d.cardsT) };
    case "lines": {
      const first = (d.spots ?? []).find((s) => s.a.trim())?.a.trim() ?? null;
      const h = d.scene ? d.h ?? 460 : d.iw && d.ih ? Math.round((800 * d.ih) / d.iw) : d.h ?? 460;
      return { type: "lines", q: d.q, scene: d.scene, img: d.img, h, spots: d.spots, say: d.say, ex: d.exFirst ? first : null };
    }
    default:
      return d;
  }
};

const TYPES_ADD: QType[] = ["mcq", "listen", "fill", "match", "order", "drop", "lines"];

export function Editor({ initial }: { initial: LessonRow | null }) {
  const tr = useTr();
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [type, setType] = useState<LessonType>(initial?.type ?? "phonics");
  const [material, setMaterial] = useState<MaterialKind | null>(initial ? materialOf(initial) : "video");
  const [video, setVideo] = useState(initial?.video_url ?? "");
  const [text, setText] = useState(initial?.material_text ?? "");
  const [pdf, setPdf] = useState(initial?.pdf_url ?? "");
  const [pdfName, setPdfName] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [qs, setQs] = useState<Draft[]>(() => initial?.questions.map(toDraft) ?? [blank("mcq", tr)]);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const parsed = parseYouTube(video);
  const vid = parsed?.id ?? parsed?.playlist ?? null;

  const upd = (i: number, patch: Partial<Draft>) => setQs((a) => a.map((q, k) => (k === i ? { ...q, ...patch } : q)));

  const save = () =>
    start(async () => {
      const res = await saveLesson({ id: initial?.id, title, type, material, video_url: video, material_text: text, pdf_url: pdf, questions: qs.map(toPayload) });
      if ("error" in res) return setMsg({ ok: false, t: res.error! });
      setMsg({ ok: true, t: res.skipped ? tr(`Saved. Skipped ${pl(res.skipped, "incomplete question")}.`, `Đã lưu. Bỏ qua ${res.skipped} câu chưa điền đủ.`) : tr("Lesson saved.", "Đã lưu bài.") });
      if (!initial) router.replace(`/teacher/lessons/${res.id}`);
      else router.refresh();
    });

  // The old PDF is only removed from Storage when the lesson is saved, so leaving without saving loses nothing.
  const uploadPdf = async (file: File) => {
    if (file.type !== "application/pdf") return setMsg({ ok: false, t: tr("Please choose a PDF file", "Cô chọn file PDF nhé") });
    if (file.size > PDF_MAX_BYTES) return setMsg({ ok: false, t: tr("The PDF is larger than 20 MB", "File PDF lớn hơn 20 MB") });
    setPdfBusy(true);
    try {
      const sb = createClient();
      const path = `${crypto.randomUUID()}.pdf`;
      const { error } = await sb.storage.from(PDF_BUCKET).upload(path, file, { contentType: "application/pdf" });
      if (error) throw error;
      setPdf(sb.storage.from(PDF_BUCKET).getPublicUrl(path).data.publicUrl);
      setPdfName(file.name);
      setMsg(null);
    } catch (e) {
      setMsg({ ok: false, t: tr("Could not upload the PDF: ", "Không tải được PDF: ") + ((e as Error).message ?? "") });
    } finally {
      setPdfBusy(false);
    }
  };

  const upload = async (i: number, file: File) => {
    setUploading(i);
    try {
      const dims = await new Promise<{ w: number; h: number }>((ok, bad) => {
        const im = new Image();
        im.onload = () => ok({ w: im.naturalWidth, h: im.naturalHeight });
        im.onerror = bad;
        im.src = URL.createObjectURL(file);
      });
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${crypto.randomUUID()}.${ext}`;
      const sb = createClient();
      const { error } = await sb.storage.from("lesson-images").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const url = sb.storage.from("lesson-images").getPublicUrl(path).data.publicUrl;
      upd(i, { img: url, iw: dims.w, ih: dims.h, spots: [] });
    } catch (e) {
      setMsg({ ok: false, t: tr("Could not upload the picture: ", "Không tải được ảnh: ") + ((e as Error).message ?? "") });
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className={pending ? "spin" : ""}>
      <div className="top">
        <div>
          <Link className="btn sm ghost" href="/teacher/lessons">← {tr("Lesson bank", "Ngân hàng bài")}</Link>
          <h1 style={{ marginTop: 12 }}>{initial ? tr("Edit lesson", "Sửa bài") : tr("New lesson", "Tạo bài mới")}</h1>
        </div>
        <div className="row">
          {initial && <Link className="btn ghost" href={`/teacher/lessons/${initial.id}/preview`}>{tr("Preview", "Xem thử")}</Link>}
          <button className="btn" onClick={save}>{tr("Save lesson", "Lưu bài")}</button>
        </div>
      </div>
      {msg && <div className={`fb ${msg.ok ? "ok" : "bad"}`} role="status" style={{ marginTop: 0, marginBottom: 16 }}>{msg.t}</div>}

      <div className="card" style={{ display: "grid", gap: 14, marginBottom: 18 }}>
        <div className="row">
          <label className="f grow">{tr("Title", "Tên bài")}<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tr("e.g. Short and long oo", "vd: Âm oo ngắn và dài")} /></label>
          <label className="f" style={{ flex: "0 1 200px" }}>
            {tr("Lesson type", "Dạng bài")}
            <select value={type} onChange={(e) => setType(e.target.value as LessonType)}>
              {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{tr(v.en, v.vi)}</option>)}
            </select>
          </label>
        </div>
        <div className="f">
          {tr("Study material (shown next to the exercises)", "Học liệu (hiện cạnh phần bài tập)")}
          <div className="seg" role="radiogroup" style={{ maxWidth: 520 }}>
            {([["video", tr("YouTube video", "Video YouTube")], ["text", tr("Text", "Đoạn văn")], ["pdf", "PDF"], [null, tr("None", "Không có")]] as [MaterialKind | null, string][]).map(([k, label]) => (
              <button key={label} type="button" role="radio" aria-checked={material === k} className={material === k ? "on" : ""} onClick={() => setMaterial(k)}>{label}</button>
            ))}
          </div>
        </div>
        {material === "video" && (
          <>
          <label className="f">{tr("YouTube video link", "Link video YouTube")}<input value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /></label>
          <div className="small">
            {vid ? <span style={{ color: "var(--ok)", fontWeight: 800 }}>{tr("Video found, students will watch it right here in the app", "Đã nhận video, học sinh sẽ xem ngay trong web")} (ID {vid})</span>
              : /youtube\.com\/(results|@|c\/|channel\/|user\/)/i.test(video) ? <span style={{ color: "var(--bad)", fontWeight: 700 }}>{tr("This is a search or channel page, not a video. Open the video you want, press Share → Copy, and paste that link.", "Đây là link trang tìm kiếm/kênh, không phải video. Mở đúng video, bấm Chia sẻ → Sao chép rồi dán link đó vào.")}</span>
              : video ? <span style={{ color: "var(--bad)", fontWeight: 700 }}>{tr("Video not recognised. Paste a link like youtube.com/watch?v=… or youtu.be/…", "Chưa nhận ra video. Dán link dạng youtube.com/watch?v=… hoặc youtu.be/…")}</span>
                : <span className="muted">{tr("Upload the video to YouTube (Unlisted is fine), then paste the link here.", "Tải video lên YouTube (có thể để Không công khai) rồi dán link vào đây.")}</span>}
          </div>
          {parsed && <div style={{ maxWidth: 480 }}><YouTubePlayer video={parsed} title={tr("Video preview", "Xem trước video")} /></div>}
          </>
        )}
        {material === "text" && (
          <label className="f">
            {tr("Reading text", "Đoạn văn cho học sinh đọc")}
            <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={tr("Paste or type the text students read before the exercises. Leave a blank line between paragraphs.", "Dán hoặc gõ đoạn văn học sinh đọc trước khi làm bài. Cách một dòng trống giữa các đoạn.")} />
          </label>
        )}
        {material === "pdf" && (
          <>
            <label className="f">
              {pdfBusy ? tr("Uploading…", "Đang tải lên…") : pdf ? tr("Change PDF", "Đổi file PDF khác") : tr("Upload a PDF (up to 20 MB)", "Tải file PDF lên (tối đa 20 MB)")}
              <input type="file" accept="application/pdf" disabled={pdfBusy} onChange={(e) => e.target.files?.[0] && uploadPdf(e.target.files[0])} />
            </label>
            {pdf && (
              <div className="small">
                <span style={{ color: "var(--ok)", fontWeight: 800 }}>{tr("PDF ready", "Đã có PDF")}{pdfName ? ` · ${pdfName}` : ""}</span>{" · "}
                <a href={pdf} target="_blank" rel="noopener noreferrer">{tr("Open it ↗", "Mở xem ↗")}</a>
              </div>
            )}
          </>
        )}
      </div>

      <h2 style={{ margin: "8px 0 12px" }}>{tr("Exercises", "Bài tập")} ({qs.length})</h2>
      <div style={{ display: "grid", gap: 14 }}>
        {qs.map((q, i) => (
          <div className="qe card" key={i}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b>{tr("Question", "Câu")} {i + 1} · {tr(...QT[q.type])}</b>
              <div className="row" style={{ gap: 6 }}>
                {i > 0 && <button className="btn sm ghost" aria-label={tr("Move up", "Chuyển lên")} onClick={() => setQs((a) => { const n = [...a]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })}>↑</button>}
                <button className="btn sm ghost" onClick={() => setQs((a) => a.filter((_, k) => k !== i))}>{tr("Delete", "Xoá")}</button>
              </div>
            </div>
            <QEdit q={q} i={i} upd={upd} uploading={uploading === i} onUpload={(f) => upload(i, f)} />
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <b>{tr("Add exercise", "Thêm bài tập")}</b>
        <div className="chips" style={{ marginTop: 10 }}>
          {TYPES_ADD.map((t) => <button key={t} className="btn sm ghost" onClick={() => setQs((a) => [...a, blank(t, tr)])}>+ {tr(...QT[t])}</button>)}
        </div>
        <p className="note">{tr("“Listen” audio uses automatic text-to-speech from what you type.", "Âm thanh “Nghe” dùng giọng đọc tự động từ câu cô nhập.")}</p>
      </div>

      {initial && (
        <div className="row" style={{ marginTop: 24 }}>
          {confirmDel ? (
            <>
              <span className="small">{tr("Delete this lesson from the bank and from every class schedule? Student results are deleted too.", "Xoá bài này khỏi ngân hàng và khỏi lịch của mọi lớp? Kết quả của học sinh cũng bị xoá.")}</span>
              <button className="btn sm" style={{ background: "var(--bad)" }} onClick={() => start(async () => { await deleteLesson(initial.id); router.replace("/teacher/lessons"); })}>{tr("Delete", "Xoá hẳn")}</button>
              <button className="btn sm ghost" onClick={() => setConfirmDel(false)}>{tr("Cancel", "Huỷ")}</button>
            </>
          ) : (
            <button className="btn sm ghost" onClick={() => setConfirmDel(true)}>{tr("Delete lesson", "Xoá bài")}</button>
          )}
        </div>
      )}
    </div>
  );
}

function QEdit({ q, i, upd, uploading, onUpload }: { q: Draft; i: number; upd: (i: number, p: Partial<Draft>) => void; uploading: boolean; onUpload: (f: File) => void }) {
  const tr = useTr();
  const field = (k: keyof Draft, label: string, ph = "") => (
    <label className="f">{label}<input value={String(q[k] ?? "")} placeholder={ph} onChange={(e) => upd(i, { [k]: e.target.value })} /></label>
  );
  const area = (k: keyof Draft, label: string, ph = "", rows = 4) => (
    <label className="f">{label}<textarea rows={rows} value={String(q[k] ?? "")} placeholder={ph} onChange={(e) => upd(i, { [k]: e.target.value })} /></label>
  );
  switch (q.type) {
    case "mcq":
    case "listen":
      return (
        <>
          {q.type === "listen" && field("say", tr("Word/sentence read aloud", "Câu/từ sẽ đọc to"), tr("e.g. elephant", "vd: elephant"))}
          {field("q", tr("Question", "Câu hỏi"), tr("e.g. What colour is the sky?", "vd: What colour is the sky?"))}
          <div className="grid" style={{ gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))" }}>
            {(q.opts ?? []).map((o, k) => (
              <label key={k} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                <input type="radio" name={`ans${i}`} checked={q.ans === k} onChange={() => upd(i, { ans: k })} style={{ width: 22, height: 22, flex: "none" }} aria-label={tr(`Option ${k + 1} is correct`, `Đáp án đúng là lựa chọn ${k + 1}`)} />
                <input value={o} placeholder={tr(`Option ${k + 1} (text or emoji)`, `Lựa chọn ${k + 1} (chữ hoặc emoji)`)} onChange={(e) => upd(i, { opts: (q.opts ?? []).map((x, j) => (j === k ? e.target.value : x)) })} />
              </label>
            ))}
          </div>
          <span className="note" style={{ margin: 0 }}>{tr("Selected dot = correct answer.", "Chấm tròn = đáp án đúng.")}</span>
        </>
      );
    case "fill":
      return (<>{field("q", tr("Sentence with blanks (type ___ for each blank)", "Câu có chỗ trống (gõ ___ cho mỗi chỗ trống)"), tr("e.g. She ___ a cat.", "vd: She ___ a cat."))}{field("ansT", tr("Answers, separated by commas; use | for several correct answers", "Đáp án, cách nhau bằng dấu phẩy; nhiều đáp án đúng thì dùng |"), tr("e.g. has", "vd: has"))}</>);
    case "match":
      return (<>{field("q", tr("Instructions", "Yêu cầu"))}{area("pairsT", tr("One pair per line: word = meaning (or emoji)", "Mỗi dòng một cặp: từ = nghĩa (hoặc emoji)"), tr("cat = 🐱\ndog = 🐶", "cat = con mèo\ndog = 🐶"))}</>);
    case "drop":
      return (<>{field("q", tr("Instructions", "Yêu cầu"))}{area("cardsT", tr("One per line: picture (emoji) = correct word", "Mỗi dòng: hình (emoji) = từ đúng"), "🐘 = elephant\n🦒 = giraffe")}</>);
    case "order":
      return (<>{field("q", tr("Instructions", "Yêu cầu"))}{field("ans", tr("Correct sentence (students see the words shuffled)", "Câu đúng (học sinh sẽ thấy các từ bị xáo trộn)"), tr("e.g. I like apples", "vd: I like apples"))}</>);
    case "lines": {
      const spots = q.spots ?? [];
      return (
        <>
          {field("q", tr("Instructions", "Yêu cầu"))}
          {area("say", tr("Listening script", "Lời đọc bài nghe"), tr("e.g. Look at the girl with the kite. That's May…", "vd: Look at the girl with the kite. That's May…"), 3)}
          {q.scene === "park" ? (
            <p className="note">{tr("This exercise uses the built-in park picture.", "Bài này dùng tranh công viên có sẵn.")}</p>
          ) : (
            <>
              <label className="f">
                {uploading ? tr("Uploading…", "Đang tải ảnh lên…") : q.img ? tr("Change picture", "Đổi tranh khác") : tr("Upload picture", "Tải tranh lên")}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
              </label>
              {q.img && (
                <>
                  <div className="spotimg" onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    upd(i, { spots: [...spots, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, a: "" }] });
                  }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={q.img} alt={tr("Exercise picture", "Tranh bài tập")} />
                    {spots.map((s, j) => <i key={j} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}>{j + 1}</i>)}
                  </div>
                  <p className="note" style={{ margin: 0 }}>{tr("Click the picture to add a point. Type the matching name for each point (leave empty for a distractor).", "Bấm vào tranh để đặt điểm nối. Mỗi điểm gõ tên tương ứng (để trống = điểm gây nhiễu).")}</p>
                </>
              )}
            </>
          )}
          <div style={{ display: "grid", gap: 8 }}>
            {spots.map((s, j) => (
              <div key={j} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                <b style={{ width: 26 }}>{j + 1}</b>
                <input value={s.a} placeholder={tr("Name (e.g. Lucy)", "Tên (vd: Lucy)")} onChange={(e) => upd(i, { spots: spots.map((x, k) => (k === j ? { ...x, a: e.target.value } : x)) })} />
                <button className="btn sm ghost" aria-label={tr("Delete point", "Xoá điểm")} onClick={() => upd(i, { spots: spots.filter((_, k) => k !== j) })}>×</button>
              </div>
            ))}
          </div>
          <label className="row small" style={{ gap: 8, fontWeight: 700 }}>
            <input type="checkbox" checked={!!q.exFirst} onChange={(e) => upd(i, { exFirst: e.target.checked })} style={{ width: 20, height: 20 }} />
            {tr("The first name is the example (already matched)", "Tên đầu tiên là ví dụ (đã nối sẵn)")}
          </label>
        </>
      );
    }
  }
}
