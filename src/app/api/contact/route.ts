import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const body = await request.json();
    const { inquiryType, fullName, emailOrPhone, message } = body;

    if (!fullName || !emailOrPhone || !message) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const receiverEmail =
      process.env.CONTACT_RECEIVER_EMAIL || "admissions@codingcloud.edu.mm";

    const { error } = await resend.emails.send({
      from: "Coding Cloud <onboarding@resend.dev>",
      to: receiverEmail,
      subject: `[Coding Cloud] ${inquiryType} - ${fullName}`,
      text: [
        "New Inquiry / Application from Coding Cloud Website",
        "--------------------------------------------------",
        `Category / Program : ${inquiryType}`,
        `Full Name          : ${fullName}`,
        `Phone / Email      : ${emailOrPhone}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to send email notification." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Server error while processing request." },
      { status: 500 }
    );
  }
}