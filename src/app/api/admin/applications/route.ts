import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function isAuthorized(request: Request): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const provided = request.headers.get("x-admin-password") || "";
  return provided === adminPassword;
}

export async function GET(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin password." },
        { status: 401 }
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

    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: `Failed to fetch applications: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      applications: data || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while loading applications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin password." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = String(body.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "Application ID is required." },
        { status: 400 }
      );
    }

    const updates: Record<string, string> = {};

    if (body.status !== undefined) {
      const st = String(body.status).trim();
      if (!st) {
        return NextResponse.json(
          { error: "Status cannot be empty." },
          { status: 400 }
        );
      }
      updates.status = st;
    }

    // Step 03 fields
    if (body.exam_fee_info !== undefined) {
      updates.exam_fee_info = String(body.exam_fee_info).trim();
    }
    if (body.exam_fee_status !== undefined) {
      updates.exam_fee_status = String(body.exam_fee_status).trim();
    }
    if (body.online_class_link !== undefined) {
      updates.online_class_link = String(body.online_class_link).trim();
    }

    // Step 04 fields
    if (body.award_message !== undefined) {
      updates.award_message = String(body.award_message).trim();
    }
    if (body.voucher_status !== undefined) {
      updates.voucher_status = String(body.voucher_status).trim();
    }
    if (body.voucher_instructions !== undefined) {
      updates.voucher_instructions = String(body.voucher_instructions).trim();
    }
    if (body.exam_schedule_details !== undefined) {
      updates.exam_schedule_details = String(body.exam_schedule_details).trim();
    }
    if (body.post_exam_steps !== undefined) {
      updates.post_exam_steps = String(body.post_exam_steps).trim();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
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

    const { data, error } = await supabase
      .from("applications")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: `Failed to update record: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while updating record." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin password." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const id = String(formData.get("id") || "").trim();
    const file = formData.get("questionPdf") as File | null;

    if (!id || !file) {
      return NextResponse.json(
        { error: "Application ID and Question PDF file are required." },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files (.pdf) are allowed for Question Paper." },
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
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = new Uint8Array(arrayBuffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `questions/${id}/${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("placement-tests")
      .upload(filePath, fileBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `PDF upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("placement-tests")
      .getPublicUrl(filePath);

    const { data: updated, error: updateError } = await supabase
      .from("applications")
      .update({ question_pdf_url: publicUrlData.publicUrl })
      .eq("id", id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to link Question PDF: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: updated,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while uploading Question PDF." },
      { status: 500 }
    );
  }
}