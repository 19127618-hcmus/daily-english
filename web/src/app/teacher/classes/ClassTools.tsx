"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTr } from "@/components/Lang";
import { pl } from "@/lib/i18n";
import { addStudent, createClass, deleteClass, deleteStudent, moveStudent, renameClass, resetPassword, resetStudentLooks, setAllowPick } from "../actions";

function Cred({ c, onClose }: { c: { username: string; password: string }; onClose: () => void }) {
  const tr = useTr();
  const [copied, setCopied] = useState(false);
  const text = tr(`Username: ${c.username}\nPassword: ${c.password}`, `Tên đăng nhập: ${c.username}\nMật khẩu: ${c.password}`);
  return (
    <div className="fb ok" role="status" style={{ display: "grid", gap: 8 }}>
      <span>{tr("Username", "Tên đăng nhập")}: <code>{c.username}</code> · {tr("Password", "Mật khẩu")}: <code>{c.password}</code></span>
      <span className="small" style={{ fontWeight: 600 }}>{tr("Write it down or send it to the parents now. The password won't be shown again.", "Ghi lại hoặc gửi cho phụ huynh ngay, mật khẩu sẽ không hiện lại.")}</span>
      <div className="row" style={{ gap: 6 }}>
        <button className="btn sm ghost" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true)).catch(() => {})}>{copied ? tr("Copied", "Đã chép") : tr("Copy", "Chép")}</button>
        <button className="btn sm ghost" onClick={onClose}>{tr("Close", "Đóng")}</button>
      </div>
    </div>
  );
}

export function AddStudent({ classId }: { classId: string }) {
  const tr = useTr();
  const [name, setName] = useState("");
  const [cred, setCred] = useState<{ username: string; password: string } | null>(null);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
      <form className={`row ${pending ? "spin" : ""}`} onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setErr("");
          const r = await addStudent(classId, name);
          if ("error" in r) return setErr(r.error);
          setCred(r);
          setName("");
        });
      }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={tr("New student's full name", "Họ tên học sinh mới")} style={{ flex: "1 1 220px" }} required />
        <button className="btn">{pending ? tr("Creating…", "Đang tạo…") : tr("+ Add student", "+ Thêm học sinh")}</button>
      </form>
      {err && <div className="err">{err}</div>}
      {cred && <Cred c={cred} onClose={() => setCred(null)} />}
    </div>
  );
}

export function StudentActions({ id, name, classId, classes }: { id: string; name: string; classId: string; classes: { id: string; name: string }[] }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  const [cred, setCred] = useState<{ username: string; password: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  if (!open) return <button className="btn sm ghost" onClick={() => setOpen(true)}>{tr("Options", "Tuỳ chọn")}</button>;
  return (
    <div className={pending ? "spin" : ""} style={{ display: "grid", gap: 8, minWidth: 220 }}>
      <div className="row" style={{ gap: 6 }}>
        <button className="btn sm ghost" onClick={() => start(async () => { const r = await resetPassword(id); if (!("error" in r)) setCred(r); })}>{tr("Reset password", "Đặt lại mật khẩu")}</button>
        <select aria-label={tr(`Move ${name} to class`, `Chuyển ${name} sang lớp`)} value={classId} style={{ width: "auto", padding: "6px 8px" }}
          onChange={(e) => start(() => moveStudent(id, e.target.value))}>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {confirm ? (
          <>
            <button className="btn sm" style={{ background: "var(--bad)" }} onClick={() => start(() => deleteStudent(id))}>{tr(`Delete ${name}`, `Xoá hẳn ${name}`)}</button>
            <button className="btn sm ghost" onClick={() => setConfirm(false)}>{tr("Cancel", "Huỷ")}</button>
          </>
        ) : (
          <button className="btn sm ghost" onClick={() => setConfirm(true)}>{tr("Delete", "Xoá")}</button>
        )}
        <button className="btn sm ghost" onClick={() => { setOpen(false); setCred(null); setConfirm(false); }}>{tr("Close", "Đóng")}</button>
      </div>
      {confirm && <span className="small muted">{tr("Deletes this student's account and all their results. This can't be undone.", "Xoá tài khoản và toàn bộ kết quả của em này. Không khôi phục được.")}</span>}
      {cred && <Cred c={cred} onClose={() => setCred(null)} />}
    </div>
  );
}

export function NewClass() {
  const tr = useTr();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  if (!open) return <button className="btn" onClick={() => setOpen(true)}>{tr("+ New class", "+ Tạo lớp")}</button>;
  return (
    <form className={`row ${pending ? "spin" : ""}`} onSubmit={(e) => { e.preventDefault(); start(async () => { const id = await createClass(name); setOpen(false); setName(""); router.push(`/teacher/classes?class=${id}`); }); }}>
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={tr("e.g. Class 4A", "vd: Lớp 4A")} required style={{ width: 180 }} />
      <button className="btn">{tr("Create", "Tạo")}</button>
      <button type="button" className="btn ghost" onClick={() => setOpen(false)}>{tr("Cancel", "Huỷ")}</button>
    </form>
  );
}

export function RenameClass({ id, name }: { id: string; name: string }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(name);
  const [pending, start] = useTransition();
  if (!open) return <button className="btn sm ghost" onClick={() => setOpen(true)}>{tr("Rename class", "Đổi tên lớp")}</button>;
  return (
    <form className={`row ${pending ? "spin" : ""}`} onSubmit={(e) => { e.preventDefault(); start(async () => { await renameClass(id, v); setOpen(false); }); }}>
      <input value={v} onChange={(e) => setV(e.target.value)} required style={{ width: 160 }} aria-label={tr("Class name", "Tên lớp")} />
      <button className="btn sm">{tr("Save", "Lưu")}</button>
      <button type="button" className="btn sm ghost" onClick={() => setOpen(false)}>{tr("Cancel", "Huỷ")}</button>
    </form>
  );
}

export function AllowPick({ id, allow }: { id: string; allow: boolean }) {
  const tr = useTr();
  const [pending, start] = useTransition();
  return (
    <label className={`row small ${pending ? "spin" : ""}`} style={{ gap: 8, fontWeight: 700 }}>
      <input type="checkbox" checked={allow} onChange={(e) => start(() => setAllowPick(id, e.target.checked))} style={{ width: 22, height: 22 }} />
      {tr("Let students pick their own colours", "Cho học sinh tự đổi màu")}
    </label>
  );
}

export function ResetLooks({ id, n }: { id: string; n: number }) {
  const tr = useTr();
  const [pending, start] = useTransition();
  return (
    <p className="note">
      {tr(`${pl(n, "student")} ${n === 1 ? "uses" : "use"} their own colours.`, `${n} học sinh đang dùng màu riêng.`)}{" "}
      <button className={`btn sm ghost ${pending ? "spin" : ""}`} onClick={() => start(() => resetStudentLooks(id))}>{tr("Reset everyone to class colours", "Đưa tất cả về màu lớp")}</button>
    </p>
  );
}

export function DeleteClass({ id, name }: { id: string; name: string }) {
  const tr = useTr();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  if (!confirm) return <button className="btn sm ghost" onClick={() => setConfirm(true)}>{tr("Delete class", "Xoá lớp")}</button>;
  return (
    <div className={`row ${pending ? "spin" : ""}`} style={{ gap: 6 }}>
      <button className="btn sm" style={{ background: "var(--bad)" }} onClick={() => start(async () => {
        const r = await deleteClass(id);
        if (r?.error) return setErr(r.error);
        router.replace("/teacher/classes");
      })}>{tr(`Delete ${name}`, `Xoá hẳn ${name}`)}</button>
      <button className="btn sm ghost" onClick={() => { setConfirm(false); setErr(""); }}>{tr("Cancel", "Huỷ")}</button>
      {err ? <span className="err small">{err}</span> : <span className="small muted">{tr("The class schedule is deleted too.", "Lịch giao bài của lớp cũng bị xoá.")}</span>}
    </div>
  );
}
