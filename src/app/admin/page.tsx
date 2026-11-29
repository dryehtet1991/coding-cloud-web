"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface AnswerFileItem {
  name: string;
  url: string;
  uploaded_at: string;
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

  const fetchApplications = async (pwd: string) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/applications", {
        headers: { "x-admin-password": pwd },
      });

      if (res.status === 404) {
        setAuthenticated(false);
        sessionStorage.removeItem("cc_admin_pwd");
        setErrorMsg("Admin API route (/api/admin/applications) not found.");
        return false;
      }

      const data = await res.json();

      if (!res.ok) {
        setAuthenticated(false);
        sessionStorage.removeItem("cc_admin_pwd");
        setErrorMsg(data.error || "Invalid admin password.");
        return false;
      }

      setApplications(data.applications || []);
      setAuthenticated(true);
      setAdminPassword(pwd);
      sessionStorage.setItem("cc_admin_pwd", pwd);
      return true;
    } catch {
      setErrorMsg("Network error while loading applications.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("cc_admin_pwd");
    if (saved) {
      fetchApplications(saved);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    await fetchApplications(passwordInput.trim());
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
              Applications &amp; Scholar Management
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchApplications(adminPassword)}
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

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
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
                <th className="px-4 py-3.5">Placement Test</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Details</th>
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
                          {app.question_pdf_url ? (
                            <span className="text-emerald-400">
                              PDF Assigned
                            </span>
                          ) : (
                            <span className="text-zinc-500">No PDF yet</span>
                          )}
                        </div>
                        <div className="text-zinc-400 mt-0.5">
                          Answers: {ansCount} file(s)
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
                          onClick={() => {
                            setSelectedApp(app);
                            setQuestionPdfFile(null);
                          }}
                          className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                        >
                          View / Test
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Details & Placement Test Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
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
                    Submitted:{" "}
                    {new Date(selectedApp.created_at).toLocaleString()}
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

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-zinc-800 pt-4">
              <div>
                <dt className="text-xs text-zinc-500">Email</dt>
                <dd className="text-zinc-200">{selectedApp.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Phone</dt>
                <dd className="text-zinc-200">{selectedApp.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Gender / DOB</dt>
                <dd className="text-zinc-200">
                  {selectedApp.gender || "N/A"} &bull;{" "}
                  {selectedApp.dob || "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">NRC / ID</dt>
                <dd className="text-zinc-200">{selectedApp.nrc || "N/A"}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Education</dt>
                <dd className="text-zinc-200">
                  {selectedApp.education || "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">City / Learning Mode</dt>
                <dd className="text-zinc-200">
                  {selectedApp.city || "N/A"} &bull;{" "}
                  {selectedApp.learning_mode || "N/A"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">
                  Statement / Requirements
                </dt>
                <dd className="text-zinc-200 mt-1 whitespace-pre-line bg-zinc-950 rounded-xl p-3.5 border border-zinc-800">
                  {selectedApp.message}
                </dd>
              </div>
            </dl>

            {/* Placement Test Management Section */}
            <div className="rounded-xl bg-zinc-950 border border-amber-400/30 p-4 space-y-4">
              <h3 className="text-sm font-bold text-amber-400">
                Placement Test Materials &amp; Scholar Submissions
              </h3>

              {/* 1. Assign Question Paper PDF */}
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
                    className="rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-zinc-950 font-bold px-4 py-2 text-xs transition cursor-pointer shrink-0"
                  >
                    {uploadingPdf ? "Uploading..." : "Upload Question PDF"}
                  </button>
                </div>
              </form>

              {/* 2. Review Submitted Scholar Files */}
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
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[10px] text-zinc-500">
                            {new Date(fileItem.uploaded_at).toLocaleString()}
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
                        </div>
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
              <span className="text-xs text-zinc-400">Update Status:</span>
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