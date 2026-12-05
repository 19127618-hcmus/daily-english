"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { studentEmail } from "@/lib/auth";

export type LoginState = { error?: string };

export async function signIn(_: LoginState, form: FormData): Promise<LoginState> {
  const id = String(form.get("u") ?? "").trim().toLowerCase();
  const password = String(form.get("p") ?? "");
  if (!id || !password) return { error: "Nhập tên đăng nhập và mật khẩu nhé." };
  // Có @ là email giáo viên; không có @ là tên đăng nhập học sinh
  const email = id.includes("@") ? id : studentEmail(id);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Sai tên đăng nhập hoặc mật khẩu." };
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
