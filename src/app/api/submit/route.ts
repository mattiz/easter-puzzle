import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { TASKS } from "@/lib/tasks";

export async function POST(request: NextRequest) {
  const childId = request.headers.get("x-child-id");
  if (!childId) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const formData = await request.formData();
  const step = parseInt(formData.get("step") as string);
  const answer = formData.get("answer") as string | null;
  const photo = formData.get("photo") as File | null;

  const task = TASKS[step];
  if (!task) {
    return NextResponse.json({ error: "Ugyldig steg" }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Check if already submitted
  const { data: existing } = await supabase
    .from("submissions")
    .select("id")
    .eq("child_id", childId)
    .eq("step", step)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Allerede sendt inn" }, { status: 400 });
  }

  let photoUrl: string | null = null;

  // Upload photo if provided
  if (photo) {
    const ext = photo.name.split(".").pop() || "jpg";
    const path =
      task.type === "profile-photo"
        ? `${childId}/profile.${ext}`
        : `${childId}/step-${step}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("photos")
      .upload(path, photo, { upsert: true });

    if (uploadError) {
      return NextResponse.json(
        { error: "Kunne ikke laste opp bilde" },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from("photos")
      .getPublicUrl(path);
    photoUrl = urlData.publicUrl;

    // Update profile photo if this is the profile-photo step
    if (task.type === "profile-photo") {
      await supabase
        .from("children")
        .update({ profile_photo_url: photoUrl })
        .eq("id", childId);
    }
  }

  // Determine submission status
  const status = task.requiresApproval ? "pending" : "approved";

  // Create submission
  const { error: insertError } = await supabase.from("submissions").insert({
    child_id: childId,
    step,
    answer,
    photo_url: photoUrl,
    status,
  });

  if (insertError) {
    return NextResponse.json(
      { error: "Kunne ikke lagre svar" },
      { status: 500 }
    );
  }

  // If not requiring approval, advance the child
  if (!task.requiresApproval) {
    await supabase
      .from("children")
      .update({ current_step: step + 1 })
      .eq("id", childId);

    // Check if all children are done with this step
    await maybeAdvanceGroup(supabase, step);
  }

  return NextResponse.json({
    success: true,
    pendingApproval: task.requiresApproval,
  });
}

async function maybeAdvanceGroup(
  supabase: ReturnType<typeof createServiceClient>,
  step: number
) {
  const { data: children } = await supabase
    .from("children")
    .select("current_step");

  if (!children) return;

  const allDone = children.every((c) => c.current_step > step);
  if (allDone) {
    await supabase
      .from("group_progress")
      .update({ current_step: step + 1 })
      .eq("id", 1);
  }
}
