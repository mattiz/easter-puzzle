import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET() {
  const supabase = createServiceClient();

  const [childrenRes, groupRes] = await Promise.all([
    supabase
      .from("children")
      .select("id, name, profile_photo_url, current_step")
      .order("name"),
    supabase
      .from("group_progress")
      .select("current_step")
      .eq("id", 1)
      .single(),
  ]);

  return NextResponse.json({
    children: childrenRes.data ?? [],
    groupStep: groupRes.data?.current_step ?? 0,
  });
}
