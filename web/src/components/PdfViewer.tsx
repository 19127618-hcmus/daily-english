"use client";
import { useEffect, useRef, useState } from "react";
import { useTr } from "./Lang";

/**
 * Draws every page of a PDF onto canvases with pdf.js, so it reads the same on every device
 * (Android Chrome cannot show a PDF inside an iframe, and iOS Safari only shows the first page).
 */
export function PdfViewer({ url, title }: { url: string; title: string }) {
  const tr = useTr();
  // A plain string, not tr itself: tr is a new function every render and would restart the drawing
  const pageWord = tr("page", "trang");
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  // Redraw only when the width really changes (not on every pixel of a resize drag)
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(([e]) => {
      clearTimeout(t);
      t = setTimeout(() => setWidth((w) => (Math.abs(w - e.contentRect.width) > 8 ? Math.floor(e.contentRect.width) : w)), 150);
    });
    ro.observe(el);
    return () => (clearTimeout(t), ro.disconnect());
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || !width) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    (async () => {
      try {
        // Loaded on demand: pdf.js is large and only PDF lessons need it.
        // The legacy build carries polyfills: the modern one calls brand-new APIs (Map.getOrInsert…)
        // that iOS Safari lacks, so PDFs stayed blank on iPhones.
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const task = pdfjs.getDocument({ url });
        destroy = () => void task.destroy();
        const doc = await task.promise;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const canvases: HTMLCanvasElement[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          if (cancelled) return;
          const page = await doc.getPage(n);
          const vp = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * dpr });
          const c = document.createElement("canvas");
          c.width = Math.floor(vp.width);
          c.height = Math.floor(vp.height);
          c.setAttribute("aria-label", `${title}, ${pageWord} ${n}/${doc.numPages}`);
          c.setAttribute("role", "img");
          await page.render({ canvas: c, viewport: vp }).promise;
          canvases.push(c);
          // Show pages as they finish so a long PDF doesn't look stuck
          if (!cancelled) {
            el.replaceChildren(...canvases);
            setState("ready");
          }
        }
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [url, width, title, pageWord]);

  return (
    <div className="pdf-view">
      {state === "loading" && <div className="pdf-msg">{tr("Loading the PDF…", "Đang mở tài liệu…")}</div>}
      {state === "error" && <div className="pdf-msg">{tr("Could not show the PDF here. Use the link below to open it.", "Không hiện được PDF ở đây. Bấm link bên dưới để mở.")}</div>}
      <div ref={box} className="pdf-pages" />
    </div>
  );
}
