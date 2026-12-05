"use client";
import { useActionState, useState } from "react";
import { signIn, type LoginState } from "./actions";

export function LoginForm() {
  const [role, setRole] = useState<"hs" | "gv">("hs");
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} style={{ display: "grid", gap: 14 }}>
      <div className="seg" role="tablist">
        <button type="button" className={role === "hs" ? "on" : ""} onClick={() => setRole("hs")}>Học sinh</button>
        <button type="button" className={role === "gv" ? "on" : ""} onClick={() => setRole("gv")}>Giáo viên</button>
      </div>
      <label className="f">
        {role === "hs" ? "Tên đăng nhập" : "Email"}
        <input name="u" autoComplete="username" autoCapitalize="off" required
          type={role === "hs" ? "text" : "email"} placeholder={role === "hs" ? "vd: minhanh.4a" : "co.giao@email.com"} />
      </label>
      <label className="f">
        Mật khẩu
        <input name="p" type="password" autoComplete="current-password" required />
      </label>
      <div className="err" aria-live="polite">{state.error}</div>
      <button className="btn" disabled={pending}>{pending ? "Đang vào…" : "Đăng nhập"}</button>
      <p className="note">
        {role === "hs" ? "Tên đăng nhập và mật khẩu do cô giáo đưa cho em. Quên mật khẩu thì hỏi cô nhé!" : "Tài khoản giáo viên đăng nhập bằng email."}
      </p>
    </form>
  );
}
