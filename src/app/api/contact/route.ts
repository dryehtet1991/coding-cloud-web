import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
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

    let photoBuffer: Buffer | null = null;
    if (photoFile && photoFile.size > 0) {
      if (photoFile.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Photo size must be under 4MB." },
          { status: 400 }
        );
      }
      const arrayBuffer = await photoFile.arrayBuffer();
      photoBuffer = Buffer.from(arrayBuffer);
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
    let photoUrl: string | null = null;

    if (photoFile && photoBuffer) {
      const fileExt = photoFile.name.split(".").pop() || "jpg";
      const safeName = fullName.toLowerCase().replace(/[^a-z0-9]/g, "-") || "applicant";
      const filePath = `${Date.now()}-${safeName}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("passport-photos")
        .upload(filePath, photoBuffer, {
          contentType: photoFile.type || "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Failed to upload passport photo: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from("passport-photos")
        .getPublicUrl(filePath);

      photoUrl = publicUrlData.publicUrl;
    }

    const isSolution = inquiryType.startsWith("solution:");

    const { error: dbError } = await supabase.from("applications").insert([
      {
        inquiry_type: inquiryType,
        full_name: fullName,
        email,
        phone,
        gender: isSolution ? null : gender || null,
        dob: isSolution ? null : dob || null,
        nrc: isSolution ? null : nrc || null,
        education: isSolution ? null : education || null,
        city: isSolution ? null : city || null,
        learning_mode: isSolution ? null : learningMode || null,
        company_name: isSolution ? companyName || null : null,
        project_budget: isSolution ? projectBudget || null : null,
        message,
        photo_url: photoUrl,
        status: "new",
      },
    ]);

    if (dbError) {
      return NextResponse.json(
        { error: `Failed to save application record: ${dbError.message}` },
        { status: 500 }
      );
    }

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

    if (photoUrl) {
      detailsLines.push(`Passport Photo URL  : ${photoUrl}`);
    }

    detailsLines.push("", "Additional Details / Message:", message);

    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      const resend = new Resend(apiKey);
      const attachments: { filename: string; content: Buffer }[] = [];

      if (photoFile && photoBuffer) {
        attachments.push({
          filename: photoFile.name || "passport-photo.jpg",
          content: photoBuffer,
        });
      }

      const receiverEmail =
        process.env.CONTACT_RECEIVER_EMAIL || "admissions@codingcloud.edu.mm";

      const { error: emailError } = await resend.emails.send({
        from: "Coding Cloud <noreply@codingcloud.asia>",
        to: receiverEmail,
        subject: `[Coding Cloud] ${inquiryType} - ${fullName}`,
        text: detailsLines.join("\n"),
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      if (emailError) {
        return NextResponse.json(
          { error: "Saved to database, but failed to send email notification." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Server error while processing request." },
      { status: 500 }
    );
  }
}