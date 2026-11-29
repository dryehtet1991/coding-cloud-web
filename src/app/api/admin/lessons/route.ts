import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function isAuthorized(request: Request): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const provided = request.headers.get("x-admin-password") || "";
  return provided === adminPassword;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data, error } = await supabase
    .from("scholar_lessons")
    .select("*")
    .order("lesson_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, lessons: data || [] });
}

export async function POST(request: Request) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const lessonDate = String(formData.get("lessonDate") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const pdfFile = formData.get("lessonPdf") as File | null;

    if (!lessonDate || !title || !pdfFile) {
      return NextResponse.json(
        { error: "Lesson Date, Title, and PDF file are required." },
        { status: 400 }
      );
    }

    if (!pdfFile.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF (.pdf) files are allowed." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const arrayBuffer = await pdfFile.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);
    const safeName = pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `lessons/${lessonDate}/${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("placement-tests")
      .upload(filePath, buffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Lesson PDF upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage
      .from("placement-tests")
      .getPublicUrl(filePath);

    const { data: inserted, error: insertError } = await supabase
      .from("scholar_lessons")
      .insert({
        lesson_date: lessonDate,
        title,
        description: description || null,
        pdf_url: pub.publicUrl,
      })
      .select("*")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: `Failed to save lesson: ${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, lesson: inserted });
  } catch {
    return NextResponse.json(
      { error: "Server error while uploading lesson PDF." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Lesson ID required." }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { error } = await supabase.from("scholar_lessons").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}