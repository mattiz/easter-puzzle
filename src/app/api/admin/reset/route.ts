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

  // List and delete all photos in storage
  const { data: children } = await supabase.from("children").select("id");
  if (children) {
    for (const child of children) {
      const { data: files } = await supabase.storage
        .from("photos")
        .list(child.id);
      if (files && files.length > 0) {
        const paths = files.map((f) => `${child.id}/${f.name}`);
        await supabase.storage.from("photos").remove(paths);
      }
    }
  }

  await Promise.all([
    supabase.from("submissions").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
    supabase.from("children").update({ current_step: 0, profile_photo_url: null }).neq("id", "00000000-0000-0000-0000-000000000000"),
    supabase.from("group_progress").update({ current_step: 0 }).eq("id", 1),
  ]);

  return NextResponse.json({ success: true });
}
