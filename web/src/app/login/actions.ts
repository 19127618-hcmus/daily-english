"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { studentEmail } from "@/lib/auth";
import { getTr } from "@/lib/i18n-server";

export type LoginState = { error?: string };

export async function signIn(_: LoginState, form: FormData): Promise<LoginState> {
  const id = String(form.get("u") ?? "").trim().toLowerCase();
  const password = String(form.get("p") ?? "");
  const tr = await getTr();
  if (!id || !password) return { error: tr("Please enter your username and password.", "Nhập tên đăng nhập và mật khẩu nhé.") };
  // With @ it is a teacher email; without @ it is a student username
  const email = id.includes("@") ? id : studentEmail(id);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: tr("Wrong username or password.", "Sai tên đăng nhập hoặc mật khẩu.") };
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
