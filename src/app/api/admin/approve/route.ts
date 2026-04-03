import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const admin = cookieStore.get("admin")?.value;
  if (!admin) {
    return NextResponse.json({ error: "Ikke admin" }, { status: 401 });
  }

  const { submissionId, action } = await request.json();
  const supabase = createServiceClient();

  if (action === "approve") {
    // Get submission details
    const { data: submission } = await supabase
      .from("submissions")
      .select("child_id, step")
      .eq("id", submissionId)
      .single();

    if (!submission) {
      return NextResponse.json({ error: "Fant ikke innsending" }, { status: 404 });
    }

    // Approve and advance child
    await supabase
      .from("submissions")
      .update({ status: "approved" })
      .eq("id", submissionId);

    await supabase
      .from("children")
      .update({ current_step: submission.step + 1 })
      .eq("id", submission.child_id);

    // Check if all children are done with this step
    const { data: children } = await supabase
      .from("children")
      .select("current_step");

    if (children?.every((c) => c.current_step > submission.step)) {
      await supabase
        .from("group_progress")
        .update({ current_step: submission.step + 1 })
        .eq("id", 1);
    }
  } else if (action === "reject") {
    await supabase
      .from("submissions")
      .update({ status: "rejected" })
      .eq("id", submissionId);

    // Delete the submission so the child can try again
    await supabase
      .from("submissions")
      .delete()
      .eq("id", submissionId);
  }

  return NextResponse.json({ success: true });
}
