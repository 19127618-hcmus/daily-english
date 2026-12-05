import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getTr } from "./i18n-server";
import { createClient } from "./supabase/server";

export type Profile = {
  id: string;
  role: "teacher" | "student";
  full_name: string;
  username: string | null;
  class_id: string | null;
  theme: string | null;
  bg: string | null;
};

export type ClassRow = {
  id: string;
  name: string;
  mode: "weekly" | "daily";
  days: number[];
  per_session: number;
  due_days: number; // due date: number of days after a lesson opens
  theme: string | null;
  bg: string | null;
  allow_pick: boolean;
};

// Student accounts have no real email: the username is mapped to an internal email.
// The default domain must not change: existing student accounts are stored under it.
export const STUDENT_EMAIL_DOMAIN = process.env.STUDENT_EMAIL_DOMAIN || "hocsinh.dailyenglish.app";
export const studentEmail = (username: string) => `${username.toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;

export const getSession = cache(async () => {
  const supabase = await createClient();
  // getClaims verifies the JWT signature on the server (JWKS keys are cached) instead of calling the Auth server every time
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", id).single<Profile>();
  return profile ? { supabase, user: { id, email: data.claims.email as string | undefined }, profile } : null;
});

export async function requireTeacher() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.profile.role !== "teacher") redirect("/student");
  return s;
}

export async function requireStudent() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.profile.role !== "student") redirect("/teacher");
  return s;
}

/** For Server Actions: throws instead of redirecting. */
export async function assertTeacher() {
  const s = await getSession();
  if (!s || s.profile.role !== "teacher") throw new Error((await getTr())("Not allowed", "Không có quyền"));
  return s;
}
export async function assertUser() {
  const s = await getSession();
  if (!s) throw new Error((await getTr())("Not signed in", "Chưa đăng nhập"));
  return s;
}
