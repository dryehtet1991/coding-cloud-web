"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AnswerFileItem {
  name: string;
  url: string;
  uploaded_at: string;
}

interface LessonItem {
  id: string;
  lesson_date: string;
  title: string;
  description: string | null;
  pdf_url: string;
}

interface ScholarApplication {
  id: string;
  inquiry_type: string;
  full_name: string;
  email: string;
  phone: string;
  gender: string | null;
  dob: string | null;
  nrc: string | null;
  education: string | null;
  city: string | null;
  learning_mode: string | null;
  message: string;
  photo_url: string | null;
  status: string;
  question_pdf_url?: string | null;
  answer_files?: AnswerFileItem[];
  exam_fee_info?: string | null;
  exam_fee_status?: string | null;
  exam_fee_receipt_url?: string | null;
  online_class_link?: string | null;
  microsoft_email?: string | null;
  award_message?: string | null;
  voucher_status?: string | null;
  voucher_instructions?: string | null;
  exam_schedule_details?: string | null;
  post_exam_steps?: string | null;
  created_at: string;
}

const STATUS_STEPS = [
  { key: "new", label: "Submitted" },
  { key: "reviewing", label: "Under Review" },
  { key: "shortlisted", label: "Shortlisted / Exam" },
  { key: "approved", label: "Awarded" },
];

function getStepIndex(status: string): number {
  const normalized = (status || "new").toLowerCase();
  if (normalized.includes("approv") || normalized.includes("award")) return 3;
  if (
    normalized.includes("short") ||
    normalized.includes("interview") ||
    normalized.includes("exam")
  )
    return 2;
  if (normalized.includes("review")) return 1;
  return 0;
}

export default function ScholarDashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [appData, setAppData] = useState<ScholarApplication | null>(null);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [education, setEducation] = useState("");
  const [learningMode, setLearningMode] = useState("");

  // Step 02 Placement Test Answer Upload
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadingAnswers, setUploadingAnswers] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Step 03 Exam Fee Receipt & Microsoft Mail States
  const [microsoftEmailInput, setMicrosoftEmailInput] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [savingExamPrep, setSavingExamPrep] = useState(false);
  const [examPrepError, setExamPrepError] = useState("");

  // WebP Converted Exam Fee Receipt Screenshot URL
  const [webpReceiptUrl, setWebpReceiptUrl] = useState<string | null>(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem("cc_scholar_email") || "";
    if (!savedEmail) {
      router.replace("/scholar");
      return;
    }
    setEmail(savedEmail);

    const loadRecord = async () => {
      setLoading(true);
      try {
        const [appRes, lessonsRes] = await Promise.all([
          fetch(
            `/api/scholar/application?email=${encodeURIComponent(savedEmail)}`
          ),
          fetch("/api/scholar/exam-prep"),
        ]);

        const data = await appRes.json();
        if (appRes.ok && data.application) {
          setAppData(data.application);
          setPhone(data.application.phone || "");
          setCity(data.application.city || "");
          setEducation(data.application.education || "");
          setLearningMode(data.application.learning_mode || "");
          setMicrosoftEmailInput(data.application.microsoft_email || "");
        }

        const lessonsData = await lessonsRes.json();
        if (lessonsRes.ok && Array.isArray(lessonsData.lessons)) {
          setLessons(lessonsData.lessons);
        }
      } finally {
        setLoading(false);
      }
    };

    loadRecord();
  }, [router]);

  // Convert Exam Fee Receipt Screenshot to WebP when Exam Fee is Verified
  useEffect(() => {
    const receiptUrl = appData?.exam_fee_receipt_url;
    const isVerified =
      (appData?.exam_fee_status || "").toLowerCase() === "verified";

    if (!receiptUrl || !isVerified || receiptUrl.toLowerCase().endsWith(".pdf")) {
      setWebpReceiptUrl(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const webpDataUrl = canvas.toDataURL("image/webp", 0.92);
          setWebpReceiptUrl(webpDataUrl);
        } else {
          setWebpReceiptUrl(receiptUrl);
        }
      } catch {
        setWebpReceiptUrl(receiptUrl);
      }
    };
    img.onerror = () => {
      if (!cancelled) setWebpReceiptUrl(receiptUrl);
    };
    img.src = receiptUrl;

    return () => {
      cancelled = true;
    };
  }, [appData?.exam_fee_receipt_url, appData?.exam_fee_status]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback("");

    try {
      const res = await fetch("/api/scholar/application", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone,
          city,
          education,
          learningMode,
        }),
      });
      const data = await res.json();
      if (res.ok && data.application) {
        setAppData(data.application);
        setEditing(false);
        setFeedback("Your profile details have been updated successfully.");
      } else {
        setFeedback(data.error || "Failed to update profile details.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAnswers = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError("");
    setFeedback("");

    if (selectedFiles.length === 0) {
      setUploadError(
        "Please select your completed .docx, .xlsx, or .pptx file(s)."
      );
      return;
    }

    setUploadingAnswers(true);
    try {
      const formData = new FormData();
      formData.append("email", email);
      selectedFiles.forEach((f) => formData.append("files", f));

      const res = await fetch("/api/scholar/placement", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setUploadError(data.error || "Failed to upload answer files.");
      } else if (data.application) {
        setAppData(data.application);
        setSelectedFiles([]);
        const inputEl = document.getElementById(
          "placement-answer-input"
        ) as HTMLInputElement | null;
        if (inputEl) inputEl.value = "";
        setFeedback(
          "Your placement test answer file(s) have been submitted for Admin review."
        );
      }
    } catch {
      setUploadError("Network error while uploading files.");
    } finally {
      setUploadingAnswers(false);
    }
  };

  const handleSaveExamPrep = async (e: React.FormEvent) => {
    e.preventDefault();
    setExamPrepError("");
    setFeedback("");

    if (!microsoftEmailInput.trim() && !receiptFile) {
      setExamPrepError(
        "Please enter your Microsoft Mail Account or select a payment receipt file."
      );
      return;
    }

    setSavingExamPrep(true);
    try {
      const formData = new FormData();
      formData.append("email", email);
      if (microsoftEmailInput.trim()) {
        formData.append("microsoftEmail", microsoftEmailInput.trim());
      }
      if (receiptFile) {
        formData.append("receiptFile", receiptFile);
      }

      const res = await fetch("/api/scholar/exam-prep", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setExamPrepError(data.error || "Failed to save Exam & Class details.");
      } else if (data.application) {
        setAppData(data.application);
        setReceiptFile(null);
        setFeedback(
          "Your Microsoft Account and/or Exam Fee receipt has been submitted successfully."
        );
      }
    } catch {
      setExamPrepError("Network error while saving details.");
    } finally {
      setSavingExamPrep(false);
    }
  };

  const handleDownloadWebpReceipt = () => {
    const receiptUrl = appData?.exam_fee_receipt_url;
    if (!receiptUrl || !appData) return;

    const isPdf = receiptUrl.toLowerCase().endsWith(".pdf");
    const targetUrl = isPdf ? receiptUrl : webpReceiptUrl || receiptUrl;
    const ext = isPdf ? "pdf" : "webp";

    const safeFileName = `${appData.full_name
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_")}_exam_fee_receipt.${ext}`;

    const link = document.createElement("a");
    link.href = targetUrl;
    link.download = safeFileName;
    if (isPdf) link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    localStorage.removeItem("cc_scholar_email");
    router.push("/scholar");
  };

  const activeStep = getStepIndex(appData?.status || "new");
  const answerFiles = Array.isArray(appData?.answer_files)
    ? appData.answer_files
    : [];
  const isExamFeeVerified =
    (appData?.exam_fee_status || "").toLowerCase() === "verified";
  const isReceiptPdf = (appData?.exam_fee_receipt_url || "")
    .toLowerCase()
    .endsWith(".pdf");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Top Bar */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Coding Cloud Scholar Portal
            </span>
            <h1 className="text-xl font-bold text-white">Scholar Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400 hidden sm:inline">
              {email}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-zinc-700 hover:border-amber-400 px-3 py-1.5 text-xs text-zinc-200 transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {feedback && (
          <div className="rounded-xl bg-amber-400/10 border border-amber-400/40 px-4 py-3 text-sm text-amber-200">
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-zinc-400">
            Loading scholar record...
          </div>
        ) : !appData ? (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-4">
            <h2 className="text-lg font-semibold text-white">
              No Application Found Yet
            </h2>
            <p className="text-sm text-zinc-400">
              No scholarship application is associated with {email} yet.
            </p>
            <Link
              href="/scholar"
              className="inline-block rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-5 py-2.5 text-sm transition"
            >
              Register for Scholarship &rarr;
            </Link>
          </div>
        ) : (
          <>
            {/* 1. Status & Progress Tracker */}
            <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-400">
                    Application Status
                  </p>
                  <h2 className="text-xl font-bold text-white mt-1">
                    {appData.full_name}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Program: {appData.inquiry_type || "MOS Scholarship"}
                  </p>
                </div>
                <span className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-zinc-950">
                  {appData.status === "approved"
                    ? "Awarded"
                    : appData.status || "New"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STATUS_STEPS.map((st, idx) => {
                  const done = idx <= activeStep;
                  return (
                    <div
                      key={st.key}
                      className={`rounded-xl p-3.5 border ${
                        done
                          ? "bg-amber-400/10 border-amber-400/50 text-amber-200"
                          : "bg-zinc-950 border-zinc-800 text-zinc-500"
                      }`}
                    >
                      <div className="text-[11px] font-mono">
                        STEP 0{idx + 1}
                      </div>
                      <div className="text-sm font-semibold mt-0.5">
                        {st.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* STEP 04: Official Scholarship Award, Voucher Status, CATC Schedule & Next Steps */}
            {activeStep >= 3 && (
              <section className="rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950/30 border-2 border-amber-400 p-6 sm:p-8 space-y-6 shadow-2xl">
                {/* Award Letter & Congratulations */}
                <div className="border-b border-amber-400/30 pb-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-400 text-zinc-950">
                      Step 04 &bull; Official Scholarship Award
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      Voucher Status:{" "}
                      {appData.voucher_status ||
                        "Allocated & Ready (CATC Proctor)"}
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-white">
                    Congratulations, {appData.full_name}!
                  </h3>

                  <div className="rounded-xl bg-zinc-950/90 border border-amber-400/30 p-5 text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                    {appData.award_message ||
                      `Dear ${appData.full_name},\n\nOn behalf of Coding Cloud Best IT Solution and our Certiport Authorized Testing Center (CATC) partner, we are pleased to formally award you the Microsoft Office Specialist (MOS) Certification Scholarship.\n\nYour official Certiport exam seat and exam voucher have been allocated for your upcoming certification session. Please carefully review your Exam Schedule, Testing Center instructions, and Post-Exam steps below.`}
                  </div>
                </div>

                {/* Grid: Exam Schedule / CATC Details + Voucher Instructions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Exam Schedule & CATC Details */}
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-2.5">
                    <h4 className="text-sm font-bold text-amber-400">
                      Exam Schedule &amp; CATC Testing Center Details
                    </h4>
                    <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                      {appData.exam_schedule_details ||
                        "• Testing Center: Coding Cloud / Partner Certiport Authorized Testing Center (CATC)\n• Exam Format: Live-in-the-App Microsoft Office Specialist (MOS)\n• Required Documents: Original NRC / Government ID matching your profile photo\n• Arrival / Check-in: Please be ready at least 30 minutes before your scheduled exam slot."}
                    </div>
                  </div>

                  {/* Voucher & Proctor Instructions */}
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-2.5">
                    <h4 className="text-sm font-bold text-amber-400">
                      Certiport Exam Voucher &amp; Session Instructions
                    </h4>
                    <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                      {appData.voucher_instructions ||
                        `• Voucher Status: ${
                          appData.voucher_status ||
                          "Allocated & Managed by CATC Proctor"
                        }\n• Your exam voucher is pre-assigned directly to your Certiport candidate profile by our Testing Center Administrator.\n• Ensure you know your Certiport login credentials and verified Microsoft Account (${
                          appData.microsoft_email || appData.email
                        }) prior to exam check-in.`}
                    </div>
                  </div>
                </div>

                {/* Post-Exam & Certification Next Steps */}
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-2.5">
                  <h4 className="text-sm font-bold text-amber-400">
                    Post-Exam &amp; Official Certification Next Steps
                  </h4>
                  <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                    {appData.post_exam_steps ||
                      "1. Immediate Score Report: Upon completing your MOS exam, your official score report will be generated immediately in your Certiport account.\n2. Official Digital Certificate: Log in to certiport.com -> My Transcript to download your official Microsoft Office Specialist PDF certificate.\n3. Credly Digital Badge: Accept your verified Microsoft Credly badge invitation sent to your email to share on LinkedIn and your CV."}
                  </div>
                </div>
              </section>
            )}

            {/* STEP 03: Shortlisted / Exam Classroom & Exam Hub */}
            {activeStep >= 2 && (
              <section className="rounded-2xl bg-zinc-900 border border-amber-400/50 p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                      Step 03 &bull; Shortlisted Scholar Hub
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      Exam Registration, Online Class &amp; Daily Lessons
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      isExamFeeVerified
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : appData.exam_fee_status === "submitted"
                        ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    Exam Fee: {appData.exam_fee_status || "Unpaid"}
                  </span>
                </div>

                {/* Top Grid: Online Class Link (+ Verified Receipt Screenshot WebP) + Exam Fee & Microsoft Account */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Card: Online Class Link + Verified Exam Fee Receipt (.webp) */}
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-amber-400">
                        Online Class &amp; Live Training Link
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Learning Mode:{" "}
                        <strong className="text-zinc-200">
                          {appData.learning_mode || "Online"}
                        </strong>
                        . Join your live MOS preparation sessions using the link
                        provided by your instructor below.
                      </p>

                      {appData.online_class_link ? (
                        <div className="pt-1 space-y-2">
                          <a
                            href={appData.online_class_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-4 py-2.5 text-xs transition"
                          >
                            <span>Join Online Class Room &#8599;</span>
                          </a>
                          <p className="text-[11px] text-zinc-500 break-all">
                            {appData.online_class_link}
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-xs text-zinc-400">
                          Your Online Class link will appear here once
                          scheduled by the Admissions Team.
                        </div>
                      )}
                    </div>

                    {/* Verified Exam Fee Payment Receipt (.webp) + Download Button */}
                    {isExamFeeVerified && appData.exam_fee_receipt_url && (
                      <div className="border-t border-zinc-800 pt-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-400">
                            Verified Exam Fee Receipt
                          </span>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {isReceiptPdf ? "PDF Verified" : "WEBP Verified"}
                          </span>
                        </div>

                        <div className="flex flex-col items-start gap-3">
                          {!isReceiptPdf ? (
                            <img
                              src={
                                webpReceiptUrl || appData.exam_fee_receipt_url
                              }
                              alt="Verified Exam Fee Receipt"
                              className="w-full max-h-56 rounded-xl object-contain border border-emerald-400/40 bg-zinc-900 p-1.5"
                            />
                          ) : (
                            <div className="w-full rounded-xl border border-emerald-400/40 bg-zinc-900 px-3.5 py-3 text-xs text-zinc-300">
                              Exam Fee Payment Receipt (PDF Document)
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={handleDownloadWebpReceipt}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 hover:bg-emerald-400 hover:text-zinc-950 text-emerald-300 font-semibold px-3.5 py-2 text-xs transition cursor-pointer"
                          >
                            <span>&#11015;</span>
                            <span>
                              {isReceiptPdf
                                ? "Download Receipt (.pdf)"
                                : "Download Receipt (.webp)"}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Card: Exam Fee Payment & Microsoft Mail Account Form */}
                  <form
                    onSubmit={handleSaveExamPrep}
                    className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-4"
                  >
                    <h4 className="text-sm font-bold text-amber-400">
                      Exam Fee &amp; Microsoft Account Setup
                    </h4>

                    {appData.exam_fee_info && (
                      <div className="rounded-lg bg-amber-400/10 border border-amber-400/30 p-3 text-xs text-amber-200 whitespace-pre-line">
                        {appData.exam_fee_info}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">
                        Microsoft Account Email (for Certiport MOS Exam) *
                      </label>
                      <input
                        type="email"
                        value={microsoftEmailInput}
                        onChange={(e) => setMicrosoftEmailInput(e.target.value)}
                        placeholder="e.g., yourname@outlook.com or @hotmail.com"
                        className="w-full rounded-lg bg-zinc-900 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-zinc-300">
                          Upload Exam Fee Receipt (Screenshot / PDF)
                        </label>
                        {appData.exam_fee_receipt_url && (
                          <a
                            href={appData.exam_fee_receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-emerald-400 hover:underline"
                          >
                            View Uploaded Receipt &#8599;
                          </a>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) =>
                          setReceiptFile(e.target.files?.[0] || null)
                        }
                        className="block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-400 hover:file:bg-zinc-700 cursor-pointer"
                      />
                    </div>

                    {examPrepError && (
                      <p className="text-xs text-red-400">{examPrepError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={savingExamPrep}
                      className="rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-zinc-950 font-bold px-4 py-2 text-xs transition cursor-pointer"
                    >
                      {savingExamPrep
                        ? "Saving..."
                        : "Save Microsoft Mail & Receipt \u2192"}
                    </button>
                  </form>
                </div>

                {/* Daily Classroom Lesson PDFs (Sorted by Date) */}
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-amber-400">
                        Class Materials &amp; Daily Lesson PDFs
                      </h4>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Download lecture notes and practice PDFs organized by
                        class date.
                      </p>
                    </div>
                    <span className="text-xs text-zinc-500">
                      {lessons.length} Lesson(s)
                    </span>
                  </div>

                  {lessons.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3">
                      No lesson PDFs have been posted yet. Check back soon!
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-800/80 border border-zinc-800 rounded-xl overflow-hidden">
                      {lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="p-4 bg-zinc-900/60 hover:bg-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-amber-300 font-mono text-[11px] font-semibold">
                                {lesson.lesson_date}
                              </span>
                              <h5 className="text-sm font-bold text-white">
                                {lesson.title}
                              </h5>
                            </div>
                            {lesson.description && (
                              <p className="text-xs text-zinc-400">
                                {lesson.description}
                              </p>
                            )}
                          </div>

                          <a
                            href={lesson.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-3.5 py-2 text-xs transition shrink-0"
                          >
                            <span>&#11015; Download PDF</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 2 & 3. Announcements (with Placement Test Download & Upload) + Exam / Interview Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
                <h3 className="text-base font-bold text-amber-400">
                  Announcements &amp; Updates
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {activeStep >= 1
                    ? "Please download your assigned Placement Test question paper below and upload your completed Office files."
                    : "Your application has been received and is currently in the review queue. We will notify you via email or phone (Viber) regarding next steps."}
                </p>

                {/* Placement Test Box shown in Step 02+ */}
                {(activeStep >= 1 || appData.question_pdf_url) && (
                  <div className="rounded-xl bg-zinc-950 border border-amber-400/40 p-4 space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                        Placement Test Assessment
                      </p>
                      {appData.question_pdf_url ? (
                        <a
                          href={appData.question_pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-4 py-2.5 text-xs transition"
                        >
                          <span>&#11015;</span>
                          <span>
                            Download Questions for Placement Test (PDF)
                          </span>
                        </a>
                      ) : (
                        <p className="text-xs text-zinc-400 mt-1.5">
                          Your custom Question Paper (PDF) is being prepared by
                          the Admissions Team and will appear here shortly.
                        </p>
                      )}
                    </div>

                    {/* Answer Files Upload Form */}
                    <form
                      onSubmit={handleUploadAnswers}
                      className="border-t border-zinc-800 pt-3.5 space-y-3"
                    >
                      <label
                        htmlFor="placement-answer-input"
                        className="block text-xs font-semibold text-zinc-300"
                      >
                        Upload Completed Answers (*.docx, *.xlsx, *.pptx)
                      </label>
                      <input
                        id="placement-answer-input"
                        type="file"
                        multiple
                        accept=".docx,.xlsx,.pptx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                        onChange={(e) => {
                          setUploadError("");
                          setSelectedFiles(Array.from(e.target.files || []));
                        }}
                        className="block w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-400 hover:file:bg-zinc-700 file:cursor-pointer cursor-pointer"
                      />

                      {uploadError && (
                        <p className="text-xs text-red-400">{uploadError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={uploadingAnswers}
                        className="rounded-lg bg-amber-400/20 border border-amber-400/50 hover:bg-amber-400 hover:text-zinc-950 disabled:opacity-50 text-amber-300 font-semibold px-4 py-2 text-xs transition cursor-pointer"
                      >
                        {uploadingAnswers
                          ? "Uploading Files..."
                          : "Submit Completed File(s) \u2192"}
                      </button>
                    </form>

                    {/* Previously Uploaded Answer Files */}
                    {answerFiles.length > 0 && (
                      <div className="border-t border-zinc-800 pt-3 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Submitted Answer Files ({answerFiles.length})
                        </p>
                        <ul className="space-y-1">
                          {answerFiles.map((item, i) => (
                            <li
                              key={`${item.url}-${i}`}
                              className="flex items-center justify-between text-xs bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800"
                            >
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-amber-300 hover:underline truncate max-w-[220px]"
                              >
                                {item.name}
                              </a>
                              <span className="text-[10px] text-zinc-500">
                                {new Date(
                                  item.uploaded_at
                                ).toLocaleDateString()}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-2">
                <h3 className="text-base font-bold text-amber-400">
                  Exam &amp; Interview Guidelines
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  For Microsoft Office Specialist (MOS) Certiport testing, make
                  sure your profile photo matches your ID/NRC. Exam and
                  interview schedules will be shared with shortlisted applicants.
                </p>
              </section>
            </div>

            {/* 4. Profile & Application Details */}
            <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white">
                  Submitted Profile &amp; Details
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(!editing);
                    setFeedback("");
                  }}
                  className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3.5 py-1.5 text-xs font-semibold text-amber-400 transition cursor-pointer"
                >
                  {editing ? "Cancel" : "Edit Info"}
                </button>
              </div>

              {editing ? (
                <form
                  onSubmit={handleSaveProfile}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Phone (Viber / Telegram) *
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      City / Township
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Education
                    </label>
                    <input
                      type="text"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Learning Mode
                    </label>
                    <input
                      type="text"
                      value={learningMode}
                      onChange={(e) => setLearningMode(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-5 py-2.5 text-sm transition cursor-pointer"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {appData.photo_url && (
                    <img
                      src={appData.photo_url}
                      alt={appData.full_name}
                      className="w-28 h-28 rounded-xl object-cover border border-zinc-700 shrink-0"
                    />
                  )}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm flex-1">
                    <div>
                      <dt className="text-zinc-500 text-xs">Email</dt>
                      <dd className="text-zinc-200">{appData.email}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 text-xs">Phone</dt>
                      <dd className="text-zinc-200">{appData.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 text-xs">NRC / ID</dt>
                      <dd className="text-zinc-200">{appData.nrc || "N/A"}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 text-xs">City</dt>
                      <dd className="text-zinc-200">{appData.city || "N/A"}</dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 text-xs">Education</dt>
                      <dd className="text-zinc-200">
                        {appData.education || "N/A"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 text-xs">Learning Mode</dt>
                      <dd className="text-zinc-200">
                        {appData.learning_mode || "N/A"}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-zinc-500 text-xs">
                        Scholarship Statement / Goals
                      </dt>
                      <dd className="text-zinc-300 mt-0.5">{appData.message}</dd>
                    </div>
                  </dl>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}