import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Database service is not configured." },
        { status: 500 }
      );
    }

    if (!resendApiKey) {
      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 500 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Mark previous unused OTPs for this email as used
    await supabase
      .from("otp_codes")
      .update({ used: true })
      .eq("email", email)
      .eq("used", false);

    const { error: insertError } = await supabase.from("otp_codes").insert([
      {
        email,
        code,
        expires_at: expiresAt,
        used: false,
      },
    ]);

    if (insertError) {
      return NextResponse.json(
        { error: `Failed to generate OTP: ${insertError.message}` },
        { status: 500 }
      );
    }

    const resend = new Resend(resendApiKey);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "Coding Cloud <noreply@codingcloud.asia>";

    const { error: emailError } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: `[Coding Cloud] Your Verification OTP Code: ${code}`,
      text: [
        "Coding Cloud Best IT Solution - Scholar Portal",
        "==============================================",
        `Your 6-digit verification code is: ${code}`,
        "This code will expire in 5 minutes.",
        "If you did not request this code, please ignore this email.",
      ].join("\n"),
    });

    if (emailError) {
      return NextResponse.json(
        { error: `Failed to send OTP email: ${emailError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "6-digit OTP code sent to your email.",
    });
  } catch {
    return NextResponse.json(
      { error: "Server error while sending OTP." },
      { status: 500 }
    );
  }
}