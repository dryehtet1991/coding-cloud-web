import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const ALLOWED_EXTENSIONS = [".docx", ".xlsx", ".pptx"];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const files = formData.getAll("files") as File[];

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid scholar email is required." },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one .docx, .xlsx, or .pptx file." },
        { status: 400 }
      );
    }

    for (const f of files) {
      const lower = f.name.toLowerCase();
      const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!validExt) {
        return NextResponse.json(
          {
            error: `Invalid file "${f.name}". Only .docx, .xlsx, and .pptx files are allowed.`,
          },
          { status: 400 }
        );
      }
      if (f.size > 15 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File "${f.name}" exceeds the 15MB limit.` },
          { status: 400 }
        );
      }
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

    const uploadedEntries: {
      name: string;
      url: string;
      uploaded_at: string;
    }[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `answers/${latestApp.id}/${Date.now()}_${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("placement-tests")
        .upload(filePath, buffer, {
          contentType: file.type || "application/octet-stream",
          upsert: true,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Failed to upload "${file.name}": ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: pub } = supabase.storage
        .from("placement-tests")
        .getPublicUrl(filePath);

      uploadedEntries.push({
        name: file.name,
        url: pub.publicUrl,
        uploaded_at: new Date().toISOString(),
      });
    }

    const existingAnswers = Array.isArray(latestApp.answer_files)
      ? latestApp.answer_files
      : [];
    const mergedAnswers = [...existingAnswers, ...uploadedEntries];

    const { data: updatedApp, error: updateError } = await supabase
      .from("applications")
      .update({ answer_files: mergedAnswers })
      .eq("id", latestApp.id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to save uploaded file records: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: updatedApp,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while uploading placement test files." },
      { status: 500 }
    );
  }
}