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
    const formData = await request.formData();

    const inquiryType = String(formData.get("inquiryType") || "");
    const fullName = String(formData.get("fullName") || "");
    const email = String(formData.get("email") || "");
    const phone = String(formData.get("phone") || "");
    const gender = String(formData.get("gender") || "");
    const dob = String(formData.get("dob") || "");
    const nrc = String(formData.get("nrc") || "");
    const education = String(formData.get("education") || "");
    const city = String(formData.get("city") || "");
    const learningMode = String(formData.get("learningMode") || "");
    const companyName = String(formData.get("companyName") || "");
    const projectBudget = String(formData.get("projectBudget") || "");
    const message = String(formData.get("message") || "");
    const photoFile = formData.get("photo") as File | null;

    if (!fullName || !email || !phone || !message) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const isSolution = inquiryType.startsWith("solution:");

    const detailsLines = [
      "New Application / Inquiry from Coding Cloud Website",
      "==================================================",
      `Program / Category  : ${inquiryType}`,
      `Full Name           : ${fullName}`,
      `Email Address       : ${email}`,
      `Phone (Viber/TG)    : ${phone}`,
    ];

    if (isSolution) {
      detailsLines.push(
        `Company / Org       : ${companyName || "N/A"}`,
        `Estimated Budget    : ${projectBudget || "N/A"}`
      );
    } else {
      detailsLines.push(
        `Gender              : ${gender || "N/A"}`,
        `Date of Birth       : ${dob || "N/A"}`,
        `NRC / ID No.        : ${nrc || "N/A"}`,
        `Education           : ${education || "N/A"}`,
        `City / Township     : ${city || "N/A"}`,
        `Learning Mode       : ${learningMode || "N/A"}`
      );
    }

    detailsLines.push("", "Additional Details / Message:", message);

    const attachments: { filename: string; content: Buffer }[] = [];

    if (photoFile && photoFile.size > 0) {
      if (photoFile.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Photo size must be under 4MB." },
          { status: 400 }
        );
      }
      const arrayBuffer = await photoFile.arrayBuffer();
      attachments.push({
        filename: photoFile.name || "passport-photo.jpg",
        content: Buffer.from(arrayBuffer),
      });
    }

    const receiverEmail =
      process.env.CONTACT_RECEIVER_EMAIL || "admissions@codingcloud.edu.mm";

    const { error } = await resend.emails.send({
      from: "Coding Cloud <onboarding@resend.dev>",
      to: receiverEmail,
      subject: `[Coding Cloud] ${inquiryType} - ${fullName}`,
      text: detailsLines.join("\n"),
      attachments: attachments.length > 0 ? attachments : undefined,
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