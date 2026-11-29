"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AnswerFileItem {
  name: string;
  url: string;
  uploaded_at: string;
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
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [education, setEducation] = useState("");
  const [learningMode, setLearningMode] = useState("");

  // Placement Test Answer Upload States
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadingAnswers, setUploadingAnswers] = useState(false);
  const [uploadError, setUploadError] = useState("");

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
        const res = await fetch(
          `/api/scholar/application?email=${encodeURIComponent(savedEmail)}`
        );
        const data = await res.json();
        if (res.ok && data.application) {
          setAppData(data.application);
          setPhone(data.application.phone || "");
          setCity(data.application.city || "");
          setEducation(data.application.education || "");
          setLearningMode(data.application.learning_mode || "");
        }
      } finally {
        setLoading(false);
      }
    };

    loadRecord();
  }, [router]);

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

  const handleAnswerFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError("");
    const fileList = Array.from(e.target.files || []);
    setSelectedFiles(fileList);
  };

  const handleUploadAnswers = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError("");
    setFeedback("");

    if (selectedFiles.length === 0) {
      setUploadError("Please select your completed .docx, .xlsx, or .pptx file(s).");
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

  const handleLogout = () => {
    localStorage.removeItem("cc_scholar_email");
    router.push("/scholar");
  };

  const activeStep = getStepIndex(appData?.status || "new");
  const answerFiles = Array.isArray(appData?.answer_files)
    ? appData.answer_files
    : [];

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
              No scholarship application is associated with {email} yet. You can
              start your application below.
            </p>
            <Link
              href={`/contact?subject=mos-scholarship&email=${encodeURIComponent(
                email
              )}`}
              className="inline-block rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-5 py-2.5 text-sm transition"
            >
              Apply for Scholarship &rarr;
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
                  {appData.status || "New"}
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

            {/* 2 & 3. Announcements (with Placement Test Download & Upload) + Exam / Interview Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
                <h3 className="text-base font-bold text-amber-400">
                  Announcements &amp; Updates
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {activeStep >= 1
                    ? "Your application is currently under review. Please download your assigned Placement Test question paper below and upload your completed Office files."
                    : "Your application has been received and is currently in the review queue. We will notify you via email or phone (Viber) regarding next steps."}
                </p>

                {/* Placement Test Box shown in Step 02 (Under Review) or when Question PDF is assigned */}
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
                          <span>Download Questions for Placement Test (PDF)</span>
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
                        onChange={handleAnswerFileSelect}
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
                                {new Date(item.uploaded_at).toLocaleDateString()}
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