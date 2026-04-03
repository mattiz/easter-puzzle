import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const { name, pin } = await request.json();

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("children")
    .select("id, name")
    .ilike("name", name)
    .eq("pin", pin)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Feil brukernavn eller PIN-kode" },
      { status: 401 }
    );
  }

  return NextResponse.json({ success: true, id: data.id, name: data.name });
}
