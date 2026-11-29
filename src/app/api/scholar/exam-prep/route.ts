import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Database service is not configured." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("scholar_lessons")
      .select("*")
      .order("lesson_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: `Failed to fetch lessons: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      lessons: data || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while loading lessons." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const microsoftEmail = String(formData.get("microsoftEmail") || "").trim();
    const receiptFile = formData.get("receiptFile") as File | null;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid scholar email is required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Database service is not configured." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: latestApp, error: fetchError } = await supabase
      .from("applications")
      .select("*")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError || !latestApp) {
      return NextResponse.json(
        { error: "Scholar application record not found." },
        { status: 404 }
      );
    }

    const updates: Record<string, string> = {};

    if (microsoftEmail) {
      updates.microsoft_email = microsoftEmail;
    }

    if (receiptFile && receiptFile.size > 0) {
      if (receiptFile.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Receipt file size must be under 10MB." },
          { status: 400 }
        );
      }

      const arrayBuffer = await receiptFile.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);
      const safeName = receiptFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `receipts/${latestApp.id}/${Date.now()}_${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("placement-tests")
        .upload(filePath, buffer, {
          contentType: receiptFile.type || "application/octet-stream",
          upsert: true,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Receipt upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: pub } = supabase.storage
        .from("placement-tests")
        .getPublicUrl(filePath);

      updates.exam_fee_receipt_url = pub.publicUrl;
      updates.exam_fee_status = "submitted";
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No updates provided." },
        { status: 400 }
      );
    }

    const { data: updatedApp, error: updateError } = await supabase
      .from("applications")
      .update(updates)
      .eq("id", latestApp.id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to save details: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: updatedApp,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while updating Exam & Class details." },
      { status: 500 }
    );
  }
}