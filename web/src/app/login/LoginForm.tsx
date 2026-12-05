"use client";
import { useActionState, useState } from "react";
import { useTr } from "@/components/Lang";
import { signIn, type LoginState } from "./actions";

export function LoginForm() {
  const tr = useTr();
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} style={{ display: "grid", gap: 14 }}>
      <div className="seg" role="tablist">
        <button type="button" className={role === "student" ? "on" : ""} onClick={() => setRole("student")}>{tr("Student", "Học sinh")}</button>
        <button type="button" className={role === "teacher" ? "on" : ""} onClick={() => setRole("teacher")}>{tr("Teacher", "Giáo viên")}</button>
      </div>
      <label className="f">
        {role === "student" ? tr("Username", "Tên đăng nhập") : "Email"}
        <input name="u" autoComplete="username" autoCapitalize="off" required
          type={role === "student" ? "text" : "email"} placeholder={role === "student" ? tr("e.g. minhanh.4a", "vd: minhanh.4a") : tr("teacher@email.com", "co.giao@email.com")} />
      </label>
      <label className="f">
        {tr("Password", "Mật khẩu")}
        <input name="p" type="password" autoComplete="current-password" required />
      </label>
      <div className="err" aria-live="polite">{state.error}</div>
      <button className="btn" disabled={pending}>{pending ? tr("Signing in…", "Đang vào…") : tr("Sign in", "Đăng nhập")}</button>
      <p className="note">
        {role === "student" ? tr("Your teacher gives you your username and password. Forgot your password? Just ask your teacher!", "Tên đăng nhập và mật khẩu do cô giáo đưa cho em. Quên mật khẩu thì hỏi cô nhé!") : tr("Teachers sign in with their email.", "Tài khoản giáo viên đăng nhập bằng email.")}
      </p>
    </form>
  );
}
