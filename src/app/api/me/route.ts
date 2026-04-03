import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const childId = request.headers.get("x-child-id");

  if (!childId) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const [childRes, groupRes] = await Promise.all([
    supabase
      .from("children")
      .select("id, name, current_step, profile_photo_url")
      .eq("id", childId)
      .single(),
    supabase
      .from("group_progress")
      .select("current_step")
      .eq("id", 1)
      .single(),
  ]);

  if (!childRes.data) {
    return NextResponse.json({ error: "Fant ikke bruker" }, { status: 404 });
  }

  const groupStep = groupRes.data?.current_step ?? 0;

  // Check if there's a pending submission for the current group step
  const { data: pendingSub } = await supabase
    .from("submissions")
    .select("id")
    .eq("child_id", childId)
    .eq("step", groupStep)
    .eq("status", "pending")
    .single();

  return NextResponse.json({
    child: childRes.data,
    groupStep,
    hasPendingSubmission: !!pendingSub,
  });
}
