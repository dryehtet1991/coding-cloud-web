"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";

type QuestionType =
  | "mcq"
  | "true_false"
  | "fill_blank"
  | "multi_select"
  | "matching"
  | "ordering";

interface PlacementQuestion {
  id: string;
  category: "Word" | "Excel" | "PowerPoint";
  question_type: QuestionType;
  prompt: string;
  options: {
    choices?: string[];
    placeholder?: string;
    left?: string[];
    right?: string[];
    steps?: string[];
  };
  points: number;
  sort_order: number;
}

interface SubmissionResult {
  id: string;
  applicant_name: string;
  selected_track: string;
  score: number;
  total_points: number;
  percentage: number;
  skill_level: string;
  created_at: string;
}

export default function MosPlacementTestPage() {
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Applicant Info (pre-filled from Scholar registration)
  const [applicantName, setApplicantName] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [isRegisteredApplicant, setIsRegisteredApplicant] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(
    "MOS Associate (Word/Excel/PowerPoint)"
  );

  // Answers map: questionId -> answer value
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const initializeAnswers = useCallback((qList: PlacementQuestion[]) => {
    const initial: Record<string, unknown> = {};
    for (const q of qList) {
      if (q.question_type === "multi_select") {
        initial[q.id] = [];
      } else if (q.question_type === "matching") {
        const mapObj: Record<string, string> = {};
        for (const l of q.options?.left || []) {
          mapObj[l] = "";
        }
        initial[q.id] = mapObj;
      } else if (q.question_type === "ordering") {
        initial[q.id] = [...(q.options?.steps || [])];
      } else {
        initial[q.id] = "";
      }
    }
    setAnswers(initial);
  }, []);

  const loadApplicantFromRegistration = useCallback(async () => {
    try {
      const savedEmail = (localStorage.getItem("cc_scholar_email") || "").trim();
      const rawProfile = localStorage.getItem("cc_scholar_profile");

      if (rawProfile) {
        try {
          const parsed = JSON.parse(rawProfile) as {
            full_name?: string;
            phone?: string;
            email?: string;
          };
          if (parsed.full_name) setApplicantName(parsed.full_name);
          if (parsed.phone) setApplicantPhone(parsed.phone);
          if (parsed.email) setApplicantEmail(parsed.email);
          if (parsed.full_name || parsed.phone || parsed.email) {
            setIsRegisteredApplicant(true);
          }
        } catch {
          // Ignore malformed cached profile
        }
      }

      if (savedEmail) {
        setApplicantEmail((prev) => prev || savedEmail);
        setIsRegisteredApplicant(true);

        const res = await fetch(
          `/api/scholar/application?email=${encodeURIComponent(savedEmail)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.application) {
            if (data.application.full_name) {
              setApplicantName(data.application.full_name);
            }
            if (data.application.phone) {
              setApplicantPhone(data.application.phone);
            }
            if (data.application.email) {
              setApplicantEmail(data.application.email);
            }
            setIsRegisteredApplicant(true);
          }
        }
      }
    } catch {
      // Non-blocking fallback if profile fetch fails
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/scholar/placement-test", {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to load placement test.");
      } else {
        const list: PlacementQuestion[] = data.questions || [];
        setQuestions(list);
        initializeAnswers(list);
      }
    } catch {
      setErrorMsg("Network error while loading questions.");
    } finally {
      setLoading(false);
    }
  }, [initializeAnswers]);

  useEffect(() => {
    loadApplicantFromRegistration();
    loadQuestions();
  }, [loadApplicantFromRegistration, loadQuestions]);

  const toggleMultiSelect = (qId: string, choice: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? [...(prev[qId] as string[])] : [];
      const exists = current.includes(choice);
      const next = exists
        ? current.filter((item) => item !== choice)
        : [...current, choice];
      return { ...prev, [qId]: next };
    });
  };

  const setMatchingPair = (qId: string, leftItem: string, rightItem: string) => {
    setAnswers((prev) => {
      const current =
        prev[qId] && typeof prev[qId] === "object"
          ? { ...(prev[qId] as Record<string, string>) }
          : {};
      current[leftItem] = rightItem;
      return { ...prev, [qId]: current };
    });
  };

  const moveOrderStep = (qId: string, index: number, direction: -1 | 1) => {
    setAnswers((prev) => {
      const list = Array.isArray(prev[qId]) ? [...(prev[qId] as string[])] : [];
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= list.length) return prev;
      const temp = list[index];
      list[index] = list[targetIdx];
      list[targetIdx] = temp;
      return { ...prev, [qId]: list };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!applicantName.trim() || !applicantPhone.trim()) {
      setErrorMsg("Please enter your full name and phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/scholar/placement-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant_name: applicantName,
          applicant_phone: applicantPhone,
          applicant_email: applicantEmail,
          selected_track: selectedTrack,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit test.");
      } else {
        setResult(data.submission);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setErrorMsg("Network error while submitting placement test.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setErrorMsg("");
    initializeAnswers(questions);
  };

  const formatTypeLabel = (type: QuestionType) => {
    switch (type) {
      case "mcq":
        return "Single Choice";
      case "true_false":
        return "True / False";
      case "fill_blank":
        return "Fill in the Blank";
      case "multi_select":
        return "Multiple Select";
      case "matching":
        return "Matching";
      case "ordering":
        return "Step Ordering";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <Link
              href="/scholar/dashboard"
              className="text-xs text-amber-400 hover:text-amber-300"
            >
              &larr; Back to Scholar Dashboard
            </Link>
            <div className="flex items-center gap-2.5 mt-1">
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                MOS Scholar Placement Test
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 font-semibold">
                AUTO-GRADED
              </span>
            </div>
            <p className="text-xs md:text-sm text-zinc-400 mt-1">
              Evaluate your Microsoft Word, Excel, and PowerPoint readiness for
              the MOS Scholarship program.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="rounded-2xl bg-zinc-900 border border-amber-400/40 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                  Placement Test Result
                </div>
                <h2 className="text-2xl font-bold text-white mt-0.5">
                  {result.applicant_name}
                </h2>
                <p className="text-xs text-zinc-400">{result.selected_track}</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-amber-400">
                  {result.score} / {result.total_points}
                </div>
                <div className="text-xs text-zinc-300 font-mono">
                  {result.percentage}%
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm">
              <span className="text-zinc-400">Recommended Level: </span>
              <strong className="text-emerald-400">{result.skill_level}</strong>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer"
              >
                Retake Test
              </button>
              <Link
                href="/scholar/dashboard"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-zinc-950 transition"
              >
                Return to Scholar Dashboard &rarr;
              </Link>
            </div>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-10 text-center text-sm text-zinc-400">
            Loading placement test questions...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Applicant Details */}
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">
                  Applicant Information
                </h2>
                {isRegisteredApplicant && (
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                    Loaded from Scholar Registration
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantPhone}
                    onChange={(e) => setApplicantPhone(e.target.value)}
                    placeholder="Phone number"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Target MOS Track
                  </label>
                  <select
                    value={selectedTrack}
                    onChange={(e) => setSelectedTrack(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white [color-scheme:dark]"
                  >
                    <option value="MOS Associate (Word/Excel/PowerPoint)">
                      MOS Associate (Word / Excel / PowerPoint)
                    </option>
                    <option value="MOS Word Specialist">
                      MOS Word Specialist
                    </option>
                    <option value="MOS Excel Specialist">
                      MOS Excel Specialist
                    </option>
                    <option value="MOS PowerPoint Specialist">
                      MOS PowerPoint Specialist
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* Questions */}
            {questions.map((q, idx) => {
              const currentAns = answers[q.id];

              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-400/15 text-amber-300">
                        Q{idx + 1}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200">
                        {q.category}
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400">
                        {formatTypeLabel(q.question_type)}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-400 font-mono">
                      {q.points} {q.points === 1 ? "pt" : "pts"}
                    </span>
                  </div>

                  <p className="text-sm md:text-base font-medium text-white leading-relaxed">
                    {q.prompt}
                  </p>

                  {/* MCQ & True/False */}
                  {(q.question_type === "mcq" ||
                    q.question_type === "true_false") && (
                    <div className="space-y-2">
                      {(q.options?.choices || []).map((choice) => {
                        const selected = currentAns === choice;
                        return (
                          <label
                            key={choice}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm cursor-pointer transition ${
                              selected
                                ? "bg-amber-400/10 border-amber-400 text-white"
                                : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              checked={selected}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: choice,
                                }))
                              }
                              className="accent-amber-400"
                            />
                            <span>{choice}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill in the Blank */}
                  {q.question_type === "fill_blank" && (
                    <input
                      type="text"
                      value={String(currentAns ?? "")}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={
                        q.options?.placeholder || "Type your answer here..."
                      }
                      className="w-full md:w-96 rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm font-mono text-white"
                    />
                  )}

                  {/* Multi Select */}
                  {q.question_type === "multi_select" && (
                    <div className="space-y-2">
                      {(q.options?.choices || []).map((choice) => {
                        const arr = Array.isArray(currentAns)
                          ? (currentAns as string[])
                          : [];
                        const checked = arr.includes(choice);
                        return (
                          <label
                            key={choice}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm cursor-pointer transition ${
                              checked
                                ? "bg-amber-400/10 border-amber-400 text-white"
                                : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleMultiSelect(q.id, choice)}
                              className="accent-amber-400"
                            />
                            <span>{choice}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Matching */}
                  {q.question_type === "matching" && (
                    <div className="space-y-3">
                      {(q.options?.left || []).map((leftItem) => {
                        const pairMap =
                          currentAns && typeof currentAns === "object"
                            ? (currentAns as Record<string, string>)
                            : {};
                        return (
                          <div
                            key={leftItem}
                            className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center rounded-xl bg-zinc-950 border border-zinc-800 p-3"
                          >
                            <div className="md:col-span-4 font-mono text-sm font-semibold text-amber-400">
                              {leftItem}
                            </div>
                            <div className="md:col-span-8">
                              <select
                                value={pairMap[leftItem] || ""}
                                onChange={(e) =>
                                  setMatchingPair(
                                    q.id,
                                    leftItem,
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs md:text-sm text-white [color-scheme:dark]"
                              >
                                <option value="">-- Select match --</option>
                                {(q.options?.right || []).map((rightItem) => (
                                  <option key={rightItem} value={rightItem}>
                                    {rightItem}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Ordering */}
                  {q.question_type === "ordering" && (
                    <div className="space-y-2">
                      {(Array.isArray(currentAns)
                        ? (currentAns as string[])
                        : []
                      ).map((step, sIdx, arr) => (
                        <div
                          key={`${step}-${sIdx}`}
                          className="flex items-center justify-between gap-3 rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3"
                        >
                          <div className="flex items-center gap-3 text-sm text-zinc-200">
                            <span className="w-6 h-6 rounded-full bg-zinc-800 text-amber-400 text-xs font-bold flex items-center justify-center shrink-0">
                              {sIdx + 1}
                            </span>
                            <span>{step}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() => moveOrderStep(q.id, sIdx, -1)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-30 cursor-pointer"
                            >
                              &uarr;
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === arr.length - 1}
                              onClick={() => moveOrderStep(q.id, sIdx, 1)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-30 cursor-pointer"
                            >
                              &darr;
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm transition cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Grading Test..." : "Submit Placement Test"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}