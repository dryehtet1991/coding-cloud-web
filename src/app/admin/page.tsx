"use client";

import React, { useEffect, useState } from "react";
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

interface ApplicationItem {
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
  company_name: string | null;
  project_budget: string | null;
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

const STATUS_OPTIONS = [
  { value: "new", label: "New (Submitted)" },
  { value: "reviewing", label: "Under Review" },
  { value: "shortlisted", label: "Shortlisted / Exam" },
  { value: "approved", label: "Awarded / Approved" },
  { value: "rejected", label: "Not Selected" },
];

export default function AdminPortalPage() {
  const [passwordInput, setPasswordInput] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);

  // Question Paper PDF upload state
  const [questionPdfFile, setQuestionPdfFile] = useState<File | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Step 03 Individual Exam & Class fields
  const [classLinkInput, setClassLinkInput] = useState("");
  const [examFeeInfoInput, setExamFeeInfoInput] = useState("");
  const [examFeeStatusInput, setExamFeeStatusInput] = useState("unpaid");
  const [savingStep03, setSavingStep03] = useState(false);

  // Step 04 Award, Voucher Status, CATC Schedule & Post-Exam fields
  const [awardMessageInput, setAwardMessageInput] = useState("");
  const [voucherStatusInput, setVoucherStatusInput] = useState(
    "Allocated & Ready (CATC Proctor)"
  );
  const [voucherInstructionsInput, setVoucherInstructionsInput] = useState("");
  const [examScheduleInput, setExamScheduleInput] = useState("");
  const [postExamStepsInput, setPostExamStepsInput] = useState("");
  const [savingStep04, setSavingStep04] = useState(false);

  // Daily Lessons Upload states
  const [lessonDate, setLessonDate] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [lessonPdfFile, setLessonPdfFile] = useState<File | null>(null);
  const [uploadingLesson, setUploadingLesson] = useState(false);

  const fetchAllAdminData = async (pwd: string) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [appsRes, lessonsRes] = await Promise.all([
        fetch("/api/admin/applications", {
          headers: { "x-admin-password": pwd },
        }),
        fetch("/api/admin/lessons", {
          headers: { "x-admin-password": pwd },
        }),
      ]);

      if (appsRes.status === 404) {
        setAuthenticated(false);
        sessionStorage.removeItem("cc_admin_pwd");
        setErrorMsg("Admin API route (/api/admin/applications) not found.");
        return false;
      }

      const data = await appsRes.json();
      if (!appsRes.ok) {
        setAuthenticated(false);
        sessionStorage.removeItem("cc_admin_pwd");
        setErrorMsg(data.error || "Invalid admin password.");
        return false;
      }

      setApplications(data.applications || []);
      if (lessonsRes.ok) {
        const lData = await lessonsRes.json();
        setLessons(lData.lessons || []);
      }

      setAuthenticated(true);
      setAdminPassword(pwd);
      sessionStorage.setItem("cc_admin_pwd", pwd);
      return true;
    } catch {
      setErrorMsg("Network error while loading admin dashboard.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("cc_admin_pwd");
    if (saved) {
      fetchAllAdminData(saved);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    await fetchAllAdminData(passwordInput.trim());
  };

  const openScholarModal = (app: ApplicationItem) => {
    setSelectedApp(app);
    setQuestionPdfFile(null);

    // Step 03 defaults
    setClassLinkInput(app.online_class_link || "");
    setExamFeeInfoInput(
      app.exam_fee_info ||
        "MOS Exam Fee: Please transfer via KBZPay / WavePay (09xxxxxxxxx) and upload your receipt screenshot."
    );
    setExamFeeStatusInput(app.exam_fee_status || "unpaid");

    // Step 04 defaults
    setAwardMessageInput(
      app.award_message ||
        `Dear ${app.full_name},\n\nCongratulations! On behalf of Coding Cloud Best IT Solution and our Certiport Authorized Testing Center (CATC) partner, you have been officially awarded the Microsoft Office Specialist (MOS) Certification Scholarship.`
    );
    setVoucherStatusInput(
      app.voucher_status || "Allocated & Ready (CATC Proctor)"
    );
    setVoucherInstructionsInput(
      app.voucher_instructions ||
        `• Your Certiport MOS Exam Voucher is allocated and managed directly by our CATC Proctor.\n• Please verify your Certiport login and Microsoft Account (${
          app.microsoft_email || app.email
        }) before the exam date.`
    );
    setExamScheduleInput(
      app.exam_schedule_details ||
        "• Exam Date & Time: To be confirmed via Viber/Email\n• Testing Center (CATC): Coding Cloud / Partner Certiport Authorized Testing Center\n• Bring Original NRC / ID matching your application photo."
    );
    setPostExamStepsInput(
      app.post_exam_steps ||
        "1. View instant score report upon finishing the exam.\n2. Download your Official Certificate PDF from certiport.com -> My Transcript.\n3. Claim your Microsoft Credly Digital Badge via email."
    );
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    setToastMsg("");
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();

      if (res.ok && data.application) {
        setApplications((prev) =>
          prev.map((item) => (item.id === id ? data.application : item))
        );
        if (selectedApp?.id === id) {
          setSelectedApp(data.application);
        }
        setToastMsg(
          `Updated ${data.application.full_name} to "${newStatus.toUpperCase()}".`
        );
      } else {
        setErrorMsg(data.error || "Failed to update status.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveStep03Details = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingStep03(true);
    setToastMsg("");

    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          id: selectedApp.id,
          online_class_link: classLinkInput,
          exam_fee_info: examFeeInfoInput,
          exam_fee_status: examFeeStatusInput,
        }),
      });
      const data = await res.json();

      if (res.ok && data.application) {
        setApplications((prev) =>
          prev.map((item) =>
            item.id === selectedApp.id ? data.application : item
          )
        );
        setSelectedApp(data.application);
        setToastMsg(
          `Saved Step 03 Class & Exam Fee settings for ${data.application.full_name}.`
        );
      } else {
        setErrorMsg(data.error || "Failed to save Step 03 details.");
      }
    } finally {
      setSavingStep03(false);
    }
  };

  const handleSaveStep04Details = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingStep04(true);
    setToastMsg("");

    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          id: selectedApp.id,
          award_message: awardMessageInput,
          voucher_status: voucherStatusInput,
          voucher_instructions: voucherInstructionsInput,
          exam_schedule_details: examScheduleInput,
          post_exam_steps: postExamStepsInput,
        }),
      });
      const data = await res.json();

      if (res.ok && data.application) {
        setApplications((prev) =>
          prev.map((item) =>
            item.id === selectedApp.id ? data.application : item
          )
        );
        setSelectedApp(data.application);
        setToastMsg(
          `Saved Step 04 Award, Voucher & CATC Schedule for ${data.application.full_name}.`
        );
      } else {
        setErrorMsg(data.error || "Failed to save Step 04 details.");
      }
    } finally {
      setSavingStep04(false);
    }
  };

  const handleUploadQuestionPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !questionPdfFile) return;

    setUploadingPdf(true);
    setToastMsg("");
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("id", selectedApp.id);
      formData.append("questionPdf", questionPdfFile);

      const res = await fetch("/api/admin/applications", {
        method: "POST",
        headers: {
          "x-admin-password": adminPassword,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.application) {
        setApplications((prev) =>
          prev.map((item) =>
            item.id === selectedApp.id ? data.application : item
          )
        );
        setSelectedApp(data.application);
        setQuestionPdfFile(null);
        setToastMsg(
          `Question Paper PDF assigned to ${data.application.full_name}.`
        );
      } else {
        setErrorMsg(data.error || "Failed to upload Question PDF.");
      }
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonDate || !lessonTitle.trim() || !lessonPdfFile) return;

    setUploadingLesson(true);
    setToastMsg("");
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("lessonDate", lessonDate);
      formData.append("title", lessonTitle.trim());
      formData.append("description", lessonDesc.trim());
      formData.append("lessonPdf", lessonPdfFile);

      const res = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "x-admin-password": adminPassword },
        body: formData,
      });
      const data = await res.json();

      if (res.ok && data.lesson) {
        setLessons((prev) => [data.lesson, ...prev]);
        setLessonTitle("");
        setLessonDesc("");
        setLessonPdfFile(null);
        setToastMsg(`Published Lesson PDF: "${data.lesson.title}"`);
      } else {
        setErrorMsg(data.error || "Failed to upload lesson PDF.");
      }
    } finally {
      setUploadingLesson(false);
    }
  };

  const handleDeleteLesson = async (id: string) => {
    const res = await fetch(`/api/admin/lessons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPassword },
    });
    if (res.ok) {
      setLessons((prev) => prev.filter((item) => item.id !== id));
      setToastMsg("Removed lesson PDF.");
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem("cc_admin_pwd");
    setAuthenticated(false);
    setAdminPassword("");
    setPasswordInput("");
    setApplications([]);
  };

  const filteredApps = applications.filter((app) => {
    const matchesStatus =
      statusFilter === "all" ||
      (app.status || "new").toLowerCase() === statusFilter;

    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.full_name.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.phone.toLowerCase().includes(q) ||
      (app.nrc || "").toLowerCase().includes(q) ||
      (app.city || "").toLowerCase().includes(q);

    return matchesStatus && matchesQuery;
  });

  const stats = {
    total: applications.length,
    newCount: applications.filter((a) => (a.status || "new") === "new").length,
    reviewing: applications.filter((a) => a.status === "reviewing").length,
    shortlisted: applications.filter((a) => a.status === "shortlisted").length,
    approved: applications.filter((a) => a.status === "approved").length,
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          <div className="mb-6">
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Coding Cloud Best IT Solution
            </span>
            <h1 className="text-2xl font-bold text-white mt-1">
              Admin Control Panel
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Enter your administrator password to manage scholarship
              applications and inquiries.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                Admin Password *
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-4 py-3 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-zinc-950 font-bold py-3 px-4 transition cursor-pointer"
            >
              {loading ? "Verifying..." : "Access Admin Dashboard \u2192"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs text-zinc-400 hover:text-amber-400 transition"
            >
              &larr; Return to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Coding Cloud Admin
            </span>
            <h1 className="text-xl font-bold text-white">
              Applications, Classroom &amp; Scholar Management
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchAllAdminData(adminPassword)}
              className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-amber-400 transition cursor-pointer"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-zinc-700 hover:border-amber-400 px-3 py-1.5 text-xs text-zinc-200 transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {toastMsg && (
          <div className="rounded-xl bg-amber-400/10 border border-amber-400/40 px-4 py-3 text-sm text-amber-200">
            {toastMsg}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <p className="text-xs text-zinc-400">Total Records</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <p className="text-xs text-zinc-400">New</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {stats.newCount}
            </p>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <p className="text-xs text-zinc-400">Under Review</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">
              {stats.reviewing}
            </p>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <p className="text-xs text-zinc-400">Shortlisted</p>
            <p className="text-2xl font-bold text-purple-400 mt-1">
              {stats.shortlisted}
            </p>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-zinc-400">Awarded</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {stats.approved}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, NRC, or city..."
            className="w-full sm:max-w-md rounded-xl bg-zinc-900 border border-zinc-800 focus:border-amber-400 focus:outline-none px-4 py-2.5 text-sm text-white placeholder-zinc-500"
          />

          <div className="flex flex-wrap gap-2">
            {["all", "new", "reviewing", "shortlisted", "approved"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase transition cursor-pointer ${
                    statusFilter === st
                      ? "bg-amber-400 text-zinc-950"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400 bg-zinc-950/50">
              <tr>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">Program</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Exam &amp; Fee</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {filteredApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-zinc-500"
                  >
                    No matching applications found.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => {
                  const ansCount = Array.isArray(app.answer_files)
                    ? app.answer_files.length
                    : 0;
                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-zinc-800/40 transition"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {app.photo_url ? (
                            <img
                              src={app.photo_url}
                              alt={app.full_name}
                              className="w-10 h-10 rounded-lg object-cover border border-zinc-700 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">
                              {app.full_name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-white">
                              {app.full_name}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {new Date(app.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        {app.inquiry_type}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="text-xs text-zinc-200">{app.email}</div>
                        <div className="text-xs text-zinc-400">{app.phone}</div>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        <div className="text-zinc-300">
                          Test Answers: {ansCount} file(s)
                        </div>
                        <div className="text-zinc-400 mt-0.5">
                          Fee:{" "}
                          <span className="uppercase font-semibold text-amber-400">
                            {app.exam_fee_status || "unpaid"}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={app.status || "new"}
                          disabled={updatingId === app.id}
                          onChange={(e) =>
                            handleStatusChange(app.id, e.target.value)
                          }
                          className="rounded-lg bg-zinc-950 border border-zinc-700 focus:border-amber-400 px-2.5 py-1.5 text-xs font-semibold text-amber-400 focus:outline-none cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openScholarModal(app)}
                          className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                        >
                          Manage &rarr;
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Daily Classroom Lesson PDFs Manager (For Step 03 Scholars) */}
        <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-5">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Step 03 Classroom Materials
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Upload Daily Lesson PDFs (By Date)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Lessons uploaded here appear in chronological order inside the
              Shortlisted / Exam Scholar Dashboard.
            </p>
          </div>

          <form
            onSubmit={handleAddLesson}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-zinc-950 border border-zinc-800 rounded-xl p-4"
          >
            <div className="md:col-span-2">
              <label className="block text-xs text-zinc-400 mb-1">
                Class Date *
              </label>
              <input
                type="date"
                required
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs text-zinc-400 mb-1">
                Lesson Title *
              </label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="e.g., Day 01 - Word Formatting"
                className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs text-zinc-400 mb-1">
                Short Note (Optional)
              </label>
              <input
                type="text"
                value={lessonDesc}
                onChange={(e) => setLessonDesc(e.target.value)}
                placeholder="Topics covered & homework"
                className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-zinc-400 mb-1">
                Lesson PDF *
              </label>
              <input
                type="file"
                required
                accept="application/pdf,.pdf"
                onChange={(e) =>
                  setLessonPdfFile(e.target.files?.[0] || null)
                }
                className="block w-full text-xs text-zinc-400 file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-400 cursor-pointer"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={uploadingLesson}
                className="w-full rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-zinc-950 font-bold py-2 px-3 text-xs transition cursor-pointer"
              >
                {uploadingLesson ? "Uploading..." : "+ Post Lesson PDF"}
              </button>
            </div>
          </form>

          {lessons.length > 0 && (
            <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-xl overflow-hidden">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="px-4 py-3 bg-zinc-950/60 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded bg-amber-400/15 text-amber-300 font-mono font-semibold">
                      {lesson.lesson_date}
                    </span>
                    <span className="font-bold text-white">{lesson.title}</span>
                    {lesson.description && (
                      <span className="text-zinc-400 hidden sm:inline">
                        — {lesson.description}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={lesson.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline"
                    >
                      Open PDF &nearr;
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson.id)}
                      className="text-red-400 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Details, Placement Test, Step 03 & Step 04 Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-3xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {selectedApp.photo_url && (
                  <img
                    src={selectedApp.photo_url}
                    alt={selectedApp.full_name}
                    className="w-20 h-24 rounded-xl object-cover border border-amber-400/50"
                  />
                )}
                <div>
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                    {selectedApp.inquiry_type}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    {selectedApp.full_name}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {selectedApp.email} &bull; {selectedApp.phone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs text-zinc-300 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* STEP 04: Award Letter, Voucher Status & CATC Schedule */}
            <form
              onSubmit={handleSaveStep04Details}
              className="rounded-xl bg-zinc-950 border-2 border-amber-400/60 p-4 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-amber-400">
                  Step 04: Scholarship Award, Voucher Status &amp; CATC Schedule
                </h3>
                <span className="text-[11px] text-zinc-400">
                  Visible when Status = Awarded
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Scholarship Award Letter / Congratulations Message
                  </label>
                  <textarea
                    rows={3}
                    value={awardMessageInput}
                    onChange={(e) => setAwardMessageInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Voucher Status (Shown to Scholar)
                  </label>
                  <select
                    value={voucherStatusInput}
                    onChange={(e) => setVoucherStatusInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-emerald-400 font-semibold"
                  >
                    <option value="Allocated & Ready (CATC Proctor)">
                      Allocated &amp; Ready (CATC Proctor)
                    </option>
                    <option value="Pending CATC Allocation">
                      Pending CATC Allocation
                    </option>
                    <option value="Exam Scheduled">Exam Scheduled</option>
                    <option value="Exam Completed / Certified">
                      Exam Completed / Certified
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Exam Schedule &amp; CATC Testing Center Details
                  </label>
                  <textarea
                    rows={2}
                    value={examScheduleInput}
                    onChange={(e) => setExamScheduleInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Voucher &amp; Exam Check-in Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={voucherInstructionsInput}
                    onChange={(e) =>
                      setVoucherInstructionsInput(e.target.value)
                    }
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Post-Exam &amp; Certification Next Steps
                  </label>
                  <textarea
                    rows={2}
                    value={postExamStepsInput}
                    onChange={(e) => setPostExamStepsInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingStep04}
                className="rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold px-4 py-2 text-xs transition cursor-pointer"
              >
                {savingStep04
                  ? "Saving..."
                  : "Save Step 04 Award & Exam Details"}
              </button>
            </form>

            {/* Step 03: Online Class Link, Exam Fee & Microsoft Account */}
            <form
              onSubmit={handleSaveStep03Details}
              className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-amber-400">
                  Step 03: Online Class, Exam Fee &amp; Microsoft Account
                </h3>
                <span className="text-xs text-zinc-400">
                  Scholar Microsoft Mail:{" "}
                  <strong className="text-emerald-400">
                    {selectedApp.microsoft_email || "Not submitted yet"}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Online Class Link (Zoom / Google Meet)
                  </label>
                  <input
                    type="url"
                    value={classLinkInput}
                    onChange={(e) => setClassLinkInput(e.target.value)}
                    placeholder="https://meet.google.com/xxx-xxxx-xxx"
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zinc-300">
                      Exam Fee Status
                    </label>
                    {selectedApp.exam_fee_receipt_url && (
                      <a
                        href={selectedApp.exam_fee_receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-emerald-400 hover:underline font-semibold"
                      >
                        View Receipt &nearr;
                      </a>
                    )}
                  </div>
                  <select
                    value={examFeeStatusInput}
                    onChange={(e) => setExamFeeStatusInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-amber-400 font-semibold"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="submitted">Receipt Submitted</option>
                    <option value="verified">Paid / Verified</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Exam Fee Payment Instructions (Shown to Scholar)
                  </label>
                  <textarea
                    rows={2}
                    value={examFeeInfoInput}
                    onChange={(e) => setExamFeeInfoInput(e.target.value)}
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingStep03}
                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-bold px-4 py-2 text-xs transition cursor-pointer"
              >
                {savingStep03
                  ? "Saving..."
                  : "Save Step 03 Class & Exam Fee Settings"}
              </button>
            </form>

            {/* Step 02 Placement Test Management Section */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-4">
              <h3 className="text-sm font-bold text-amber-400">
                Step 02: Placement Test Question &amp; Answer Files
              </h3>

              <form onSubmit={handleUploadQuestionPdf} className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-zinc-300">
                    Assign Question Paper (PDF):
                  </label>
                  {selectedApp.question_pdf_url && (
                    <a
                      href={selectedApp.question_pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      View Current Question PDF &nearr;
                    </a>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      setQuestionPdfFile(e.target.files?.[0] || null)
                    }
                    className="flex-1 text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-400 hover:file:bg-zinc-700 cursor-pointer"
                  />
                  <button
                    type="submit"
                    disabled={!questionPdfFile || uploadingPdf}
                    className="rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-amber-400 font-bold px-4 py-2 text-xs transition cursor-pointer shrink-0"
                  >
                    {uploadingPdf ? "Uploading..." : "Upload Question PDF"}
                  </button>
                </div>
              </form>

              <div className="border-t border-zinc-800 pt-3 space-y-2">
                <p className="text-xs font-semibold text-zinc-300">
                  Submitted Answer Files (*.docx, *.xlsx, *.pptx):
                </p>
                {Array.isArray(selectedApp.answer_files) &&
                selectedApp.answer_files.length > 0 ? (
                  <ul className="space-y-1.5">
                    {selectedApp.answer_files.map((fileItem, idx) => (
                      <li
                        key={`${fileItem.url}-${idx}`}
                        className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
                      >
                        <span className="text-zinc-200 truncate max-w-[260px]">
                          {fileItem.name}
                        </span>
                        <a
                          href={fileItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="rounded bg-amber-400/20 text-amber-300 hover:bg-amber-400 hover:text-zinc-950 px-2.5 py-1 font-semibold transition"
                        >
                          Download
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-500">
                    No answer files uploaded by this scholar yet.
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
              <span className="text-xs text-zinc-400">Application Status:</span>
              <select
                value={selectedApp.status || "new"}
                disabled={updatingId === selectedApp.id}
                onChange={(e) =>
                  handleStatusChange(selectedApp.id, e.target.value)
                }
                className="rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 px-3.5 py-2 text-xs font-bold text-amber-400 focus:outline-none cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}