"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";

type TrialRole = "Admin" | "Teacher" | "Parent";

interface SmsClass {
  id: string;
  class_name: string;
  academic_year: string;
  teacher_name: string | null;
}

interface SmsStudent {
  id: string;
  class_id: string | null;
  student_code: string;
  full_name: string;
  gender: string;
  guardian_phone: string | null;
  status: string;
}

interface SmsAttendance {
  id: string;
  student_id: string;
  class_id: string | null;
  attendance_date: string;
  status: string;
}

interface SmsInvoice {
  id: string;
  student_id: string;
  invoice_no: string;
  title: string;
  amount: number;
  status: string;
  due_date: string | null;
}

export default function SmsTrialPage() {
  const [role, setRole] = useState<TrialRole>("Admin");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "students" | "attendance" | "invoices"
  >("students");

  const [schoolName, setSchoolName] = useState("Demo Academy");
  const [classes, setClasses] = useState<SmsClass[]>([]);
  const [students, setStudents] = useState<SmsStudent[]>([]);
  const [attendance, setAttendance] = useState<SmsAttendance[]>([]);
  const [invoices, setInvoices] = useState<SmsInvoice[]>([]);
  const [maxStudents, setMaxStudents] = useState(25);
  const [todayStr, setTodayStr] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  // Add Student Form State
  const [studentCode, setStudentCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [classId, setClassId] = useState("");
  const [gender, setGender] = useState("Male");
  const [guardianPhone, setGuardianPhone] = useState("");

  useEffect(() => {
    setTodayStr(new Date().toISOString().slice(0, 10));
  }, []);

  const handleRoleSwitch = (nextRole: TrialRole) => {
    setRole(nextRole);
    setErrorMsg("");
    if (nextRole === "Teacher") {
      setActiveTab("attendance");
    } else if (nextRole === "Parent") {
      setActiveTab("students");
    } else {
      setActiveTab("students");
    }
  };

  const loadWorkspace = useCallback(async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/sms-trial", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to initialize SMS trial.");
      } else {
        setSchoolName(data.session?.school_name || "Demo Academy");
        setClasses(data.classes || []);
        setStudents(data.students || []);
        setAttendance(data.attendance || []);
        setInvoices(data.invoices || []);
        setMaxStudents(data.limits?.maxStudents || 25);
        setClassId((prev) =>
          !prev && data.classes?.length > 0 ? data.classes[0].id : prev
        );
      }
    } catch {
      setErrorMsg("Network error while loading SMS trial.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== "Admin") return;

    setErrorMsg("");
    setInfoMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/sms-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_student",
          student_code: studentCode,
          full_name: fullName,
          class_id: classId || null,
          gender,
          guardian_phone: guardianPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to add student.");
      } else {
        setStudents(data.students || []);
        setStudentCode("");
        setFullName("");
        setGuardianPhone("");
        setInfoMsg("New trial student added successfully.");
      }
    } catch {
      setErrorMsg("Network error while adding student.");
    } finally {
      setBusy(false);
    }
  };

  const handleAttendanceChange = async (
    student: SmsStudent,
    nextStatus: string
  ) => {
    if (role !== "Admin" && role !== "Teacher") return;

    setErrorMsg("");
    setBusy(true);
    try {
      const targetDate = todayStr || new Date().toISOString().slice(0, 10);
      const res = await fetch("/api/sms-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_attendance",
          student_id: student.id,
          class_id: student.class_id,
          attendance_date: targetDate,
          status: nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update attendance.");
      } else {
        setAttendance(data.attendance || []);
        setInfoMsg(
          `Updated ${student.full_name}'s attendance to ${nextStatus}.`
        );
      }
    } catch {
      setErrorMsg("Network error while updating attendance.");
    } finally {
      setBusy(false);
    }
  };

  const handleResetDemo = async () => {
    setErrorMsg("");
    setInfoMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/sms-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_demo" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to reset demo data.");
      } else {
        setClasses(data.classes || []);
        setStudents(data.students || []);
        setAttendance(data.attendance || []);
        setInvoices(data.invoices || []);
        setInfoMsg("Demo workspace has been reset to default sample data.");
      }
    } catch {
      setErrorMsg("Network error while resetting demo.");
    } finally {
      setBusy(false);
    }
  };

  const classMap = new Map(classes.map((c) => [c.id, c.class_name]));
  const studentMap = new Map(students.map((s) => [s.id, s.full_name]));

  const todayAttendanceMap = new Map(
    attendance
      .filter((a) => todayStr && a.attendance_date === todayStr)
      .map((a) => [a.student_id, a.status])
  );

  const presentCount = Array.from(todayAttendanceMap.values()).filter(
    (s) => s === "Present"
  ).length;

  const availableTabs: { key: "students" | "attendance" | "invoices"; label: string }[] =
    role === "Admin"
      ? [
          { key: "students", label: "Students" },
          { key: "attendance", label: "Daily Attendance" },
          { key: "invoices", label: "Fee Invoices" },
        ]
      : role === "Teacher"
      ? [
          { key: "attendance", label: "Daily Attendance" },
          { key: "students", label: "Class Roster" },
        ]
      : [
          { key: "students", label: "Student Info" },
          { key: "attendance", label: "Attendance Record" },
          { key: "invoices", label: "Fee Invoices" },
        ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar & Trial Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="text-xs text-amber-400 hover:text-amber-300"
              >
                &larr; Coding Cloud Home
              </Link>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 font-semibold">
                TRIAL VERSION
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-200 border border-zinc-700 font-semibold">
                Role: {role}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              School Management System — {schoolName}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Interactive sandbox by Coding Cloud Best IT Solution (up to{" "}
              {maxStudents} trial students).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busy || loading}
              onClick={handleResetDemo}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 transition cursor-pointer disabled:opacity-50"
            >
              Reset Sample Data
            </button>
            <Link
              href="/#contact"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-zinc-950 transition"
            >
              Request Full System &rarr;
            </Link>
          </div>
        </div>

        {/* Role Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 px-4 py-3">
          <div className="text-xs text-zinc-400">
            Switch Trial Demo Role to test permissions:
          </div>
          <div className="flex flex-wrap gap-2">
            {(["Admin", "Teacher", "Parent"] as TrialRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  role === r
                    ? "bg-amber-400 text-zinc-950"
                    : "bg-zinc-950 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                }`}
              >
                {r} View
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-4 py-3 text-sm text-amber-200">
            {infoMsg}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-xs text-zinc-400">Trial Students</div>
            <div className="text-2xl font-bold text-white mt-1">
              {students.length}{" "}
              <span className="text-xs font-normal text-zinc-500">
                / {maxStudents}
              </span>
            </div>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-xs text-zinc-400">Active Classes</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">
              {classes.length}
            </div>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-xs text-zinc-400">Present Today</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {presentCount}
            </div>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-xs text-zinc-400">Sample Invoices</div>
            <div className="text-2xl font-bold text-white mt-1">
              {invoices.length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-zinc-800 pb-3">
          {availableTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === tab.key
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
            Loading SMS Trial workspace...
          </div>
        ) : activeTab === "students" ? (
          <div
            className={`grid grid-cols-1 ${
              role === "Admin" ? "lg:grid-cols-3" : "lg:grid-cols-1"
            } gap-6`}
          >
            {/* Add Student Form (Admin Only) */}
            {role === "Admin" && (
              <form
                onSubmit={handleAddStudent}
                className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 h-fit"
              >
                <h2 className="text-base font-bold text-white">
                  Add Trial Student
                </h2>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Student Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="STU-004"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Su Myat Noe"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Class
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white [color-scheme:dark]"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.class_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white [color-scheme:dark]"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Guardian Phone
                    </label>
                    <input
                      type="text"
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      placeholder="09..."
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold py-2.5 text-sm transition cursor-pointer disabled:opacity-50"
                >
                  {busy ? "Saving..." : "+ Add Student"}
                </button>
              </form>
            )}

            {/* Students Table */}
            <div
              className={`${
                role === "Admin" ? "lg:col-span-2" : "lg:col-span-1"
              } rounded-2xl bg-zinc-900 border border-zinc-800 overflow-x-auto`}
            >
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Guardian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-zinc-800/40">
                      <td className="px-4 py-3 font-mono text-xs text-amber-400">
                        {s.student_code}
                      </td>
                      <td className="px-4 py-3 font-medium text-white">
                        {s.full_name}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {s.class_id ? classMap.get(s.class_id) || "-" : "-"}
                      </td>
                      <td className="px-4 py-3 text-zinc-400 text-xs">
                        {s.guardian_phone || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === "attendance" ? (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
            <div className="px-4 py-3 border-b border-zinc-800 text-xs text-zinc-400">
              Attendance Date:{" "}
              <strong className="text-white">{todayStr || "Today"}</strong>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Today Status</th>
                  {(role === "Admin" || role === "Teacher") && (
                    <th className="px-4 py-3">Mark Attendance</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {students.map((s) => {
                  const currentStatus =
                    todayAttendanceMap.get(s.id) || "Unmarked";
                  return (
                    <tr key={s.id} className="hover:bg-zinc-800/40">
                      <td className="px-4 py-3 font-medium text-white">
                        {s.full_name}{" "}
                        <span className="text-xs font-mono text-zinc-400">
                          ({s.student_code})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {s.class_id ? classMap.get(s.class_id) || "-" : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-amber-300">
                          {currentStatus}
                        </span>
                      </td>
                      {(role === "Admin" || role === "Teacher") && (
                        <td className="px-4 py-3 flex flex-wrap gap-1.5">
                          {["Present", "Late", "Absent"].map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={busy}
                              onClick={() => handleAttendanceChange(s, st)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                currentStatus === st
                                  ? "bg-amber-400 text-zinc-950"
                                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Invoice No</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Amount (MMK)</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-zinc-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-amber-400">
                      {inv.invoice_no}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">
                      {studentMap.get(inv.student_id) || "-"}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{inv.title}</td>
                    <td className="px-4 py-3 font-mono text-white">
                      {Number(inv.amount).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          inv.status === "Paid"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}