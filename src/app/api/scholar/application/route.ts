import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = String(searchParams.get("email") || "")
      .trim()
      .toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required." },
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
      .select("*")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: `Failed to fetch application: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: data || null,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while loading scholar record." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "").trim();
    const education = String(body.education || "").trim();
    const learningMode = String(body.learningMode || "").trim();

    if (!email || !phone) {
      return NextResponse.json(
        { error: "Email and phone number are required." },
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

    const { data: latestApp } = await supabase
      .from("applications")
      .select("id")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latestApp) {
      return NextResponse.json(
        { error: "Application record not found." },
        { status: 404 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("applications")
      .update({
        phone,
        city: city || null,
        education: education || null,
        learning_mode: learningMode || null,
      })
      .eq("id", latestApp.id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to update profile: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application: updated,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while updating profile." },
      { status: 500 }
    );
  }
}