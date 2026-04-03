import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase";

export async function GET() {
  const cookieStore = await cookies();
  const admin = cookieStore.get("admin")?.value;
  if (!admin) {
    return NextResponse.json({ error: "Ikke admin" }, { status: 401 });
  }

  const supabase = createServiceClient();

  const [childrenRes, submissionsRes, groupRes] = await Promise.all([
    supabase.from("children").select("*").order("name"),
    supabase
      .from("submissions")
      .select("*, children(name)")
      .eq("status", "pending")
      .order("created_at"),
    supabase
      .from("group_progress")
      .select("current_step")
      .eq("id", 1)
      .single(),
  ]);

  return NextResponse.json({
    children: childrenRes.data ?? [],
    pendingSubmissions: submissionsRes.data ?? [],
    groupStep: groupRes.data?.current_step ?? 0,
  });
}
