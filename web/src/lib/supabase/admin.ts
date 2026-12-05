import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Client quyền service role: chỉ dùng ở server, sau khi đã kiểm tra quyền người dùng. */
export const createAdminClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
