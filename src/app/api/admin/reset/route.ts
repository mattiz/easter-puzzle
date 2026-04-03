import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const admin = cookieStore.get("admin")?.value;
  if (!admin) {
    return NextResponse.json({ error: "Ikke admin" }, { status: 401 });
  }

  const supabase = createServiceClient();

  await Promise.all([
    supabase.from("submissions").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
    supabase.from("children").update({ current_step: 0, profile_photo_url: null }).neq("id", "00000000-0000-0000-0000-000000000000"),
    supabase.from("group_progress").update({ current_step: 0 }).eq("id", 1),
  ]);

  return NextResponse.json({ success: true });
}
