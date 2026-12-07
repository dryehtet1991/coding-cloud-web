import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const inquiryType = String(formData.get("inquiryType") || "");
    const fullName = String(formData.get("fullName") || "");
    const email = String(formData.get("email") || "").trim().toLowerCase();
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
      const safeName =
        fullName.toLowerCase().replace(/[^a-z0-9]/g, "-") || "applicant";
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
    const isScholarship = inquiryType === "MOS Scholarship";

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
      const fromEmail =
        process.env.RESEND_FROM_EMAIL || "Coding Cloud <noreply@codingcloud.asia>";
      const receiverEmail =
        process.env.CONTACT_RECEIVER_EMAIL || "noreply@codingcloud.asia";

      const attachments: { filename: string; content: Buffer }[] = [];
      if (photoFile && photoBuffer) {
        attachments.push({
          filename: photoFile.name || "passport-photo.jpg",
          content: photoBuffer,
        });
      }

      // 1. Send notification to Admin / Receiver
      const { error: adminEmailError } = await resend.emails.send({
        from: fromEmail,
        to: receiverEmail,
        subject: `[Coding Cloud] ${inquiryType} - ${fullName}`,
        text: detailsLines.join("\n"),
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      if (adminEmailError) {
        return NextResponse.json(
          {
            error: `Saved to database, but failed to send email notification: ${adminEmailError.message}`,
          },
          { status: 500 }
        );
      }

      // 2. Send confirmation email to Scholar Applicant
      if (isScholarship) {
        const applicantSubject =
          "[Coding Cloud] Scholar Application Received Successfully";
        const applicantText = [
          `Hello ${fullName},`,
          "",
          "Your Microsoft Office Specialist (MOS) Scholarship application has been submitted successfully.",
          "Our admissions team will review your application and update your status in the Scholar Portal.",
          "",
          "Application Summary:",
          `- Name          : ${fullName}`,
          `- Email         : ${email}`,
          `- Phone         : ${phone}`,
          `- Learning Mode : ${learningMode || "Online"}`,
          `- Portal Link   : https://codingcloud.asia/scholar/dashboard`,
          "",
          "Thank you,",
          "Coding Cloud Best IT Solution",
        ].join("\n");

        const applicantHtml = `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #18181b; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px;">
            <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #d97706; margin: 0 0 8px;">
              Coding Cloud Best IT Solution
            </p>
            <h2 style="margin: 0 0 12px; font-size: 20px; color: #09090b;">
              Scholar Application Submitted Successfully
            </h2>
            <p style="margin: 0 0 16px;">
              Hello <strong>${fullName}</strong>,
            </p>
            <p style="margin: 0 0 16px;">
              Your <strong>MOS Official Certification Scholarship</strong> application has been received and saved to our Scholar Portal. You can track your application progress anytime on your Scholar Dashboard.
            </p>
            <div style="background: #f4f4f5; padding: 14px 16px; border-radius: 8px; margin-bottom: 18px; font-size: 14px;">
              <div><strong>Applicant Name:</strong> ${fullName}</div>
              <div><strong>Email:</strong> ${email}</div>
              <div><strong>Phone:</strong> ${phone}</div>
              <div><strong>Learning Mode:</strong> ${learningMode || "Online"}</div>
            </div>
            <p style="margin: 0 0 20px;">
              <a href="https://codingcloud.asia/scholar/dashboard" style="display: inline-block; background: #f59e0b; color: #09090b; font-weight: 700; text-decoration: none; padding: 10px 18px; border-radius: 8px;">
                Open Scholar Dashboard
              </a>
            </p>
            <p style="margin: 0; font-size: 13px; color: #52525b;">
              Best regards,<br />
              <strong>Coding Cloud Best IT Solution</strong>
            </p>
          </div>
        `;

        const { error: applicantEmailError } = await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: applicantSubject,
          text: applicantText,
          html: applicantHtml,
        });

        // Application is already saved; log error without blocking dashboard redirect
        if (applicantEmailError) {
          console.error(
            "Failed to send applicant confirmation email:",
            applicantEmailError.message
          );
        }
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