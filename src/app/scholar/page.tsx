"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ScholarPortalPage() {
  const router = useRouter();

  // OTP Auth States
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "register">("email");
  const [loadingSend, setLoadingSend] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Scholar Registration Form States
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [nrc, setNrc] = useState("");
  const [education, setEducation] = useState("");
  const [city, setCity] = useState("");
  const [learningMode, setLearningMode] = useState("Online");
  const [message, setMessage] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submittingApp, setSubmittingApp] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoadingSend(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send OTP code.");
      } else {
        setStep("otp");
        setSecondsLeft(300);
        setInfoMsg(
          `A 6-digit OTP code has been sent to ${normalizedEmail}. It expires in 5 minutes.`
        );
      }
    } catch {
      setErrorMsg("Network error while sending OTP.");
    } finally {
      setLoadingSend(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = otpCode.trim();

    if (cleanOtp.length !== 6) {
      setErrorMsg("Please enter the complete 6-digit OTP code.");
      return;
    }

    setLoadingVerify(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, code: cleanOtp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid or expired OTP code.");
      } else {
        localStorage.setItem("cc_scholar_email", normalizedEmail);

        if (data.hasApplication) {
          router.push("/scholar/dashboard");
        } else {
          setInfoMsg(
            `Email verified (${normalizedEmail}). Please complete your Scholar Registration below.`
          );
          setStep("register");
        }
      }
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setLoadingVerify(false);
    }
  };

  const handleScholarRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg(
        "Please fill in your Full Name, Phone number, and Scholarship Statement."
      );
      return;
    }

    setSubmittingApp(true);
    try {
      const formData = new FormData();
      formData.append("inquiryType", "MOS Scholarship");
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim().toLowerCase());
      formData.append("phone", phone.trim());
      formData.append("gender", gender);
      formData.append("dob", dob);
      formData.append("nrc", nrc.trim());
      formData.append("education", education.trim());
      formData.append("city", city.trim());
      formData.append("learningMode", learningMode);
      formData.append("message", message.trim());
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit scholar registration.");
      } else {
        localStorage.setItem("cc_scholar_email", email.trim().toLowerCase());
        router.push("/scholar/dashboard");
      }
    } catch {
      setErrorMsg("Network error while submitting registration.");
    } finally {
      setSubmittingApp(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between px-4 py-10">
      <div
        className={`w-full mx-auto my-auto ${
          step === "register" ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-amber-400 hover:text-amber-300 transition"
          >
            &larr; Back to Home
          </Link>
          <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/30">
            Scholar Portal
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">
              {step === "register"
                ? "Scholar Registration Form"
                : "Scholar Login / Register"}
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">
              {step === "register"
                ? "Complete your Microsoft Office Official Certification Scholarship application to access your Scholar Dashboard."
                : "Sign in with a 6-digit email OTP to register for a scholarship or track your application status."}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 rounded-xl bg-amber-400/10 border border-amber-400/40 px-4 py-3 text-sm text-amber-200">
              {infoMsg}
            </div>
          )}

          {step === "email" && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-4 py-3 text-white placeholder-zinc-500"
                />
              </div>

              <button
                type="submit"
                disabled={loadingSend}
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-zinc-950 font-bold py-3 px-4 transition cursor-pointer"
              >
                {loadingSend ? "Sending OTP..." : "Send 6-Digit OTP \u2192"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    6-Digit OTP Code *
                  </label>
                  {secondsLeft > 0 && (
                    <span className="text-xs font-mono text-amber-400">
                      Expires in {formatTimer(secondsLeft)}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="123456"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-4 py-3 text-center text-2xl font-mono tracking-[0.4em] text-amber-400 placeholder-zinc-600"
                />
              </div>

              <button
                type="submit"
                disabled={loadingVerify}
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-zinc-950 font-bold py-3 px-4 transition cursor-pointer"
              >
                {loadingVerify ? "Verifying..." : "Verify & Continue \u2192"}
              </button>

              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtpCode("");
                    setErrorMsg("");
                    setInfoMsg("");
                  }}
                  className="hover:text-amber-400 transition cursor-pointer"
                >
                  &larr; Change Email
                </button>
                <button
                  type="button"
                  disabled={loadingSend || secondsLeft > 240}
                  onClick={handleSendOtp}
                  className="hover:text-amber-400 disabled:opacity-40 transition cursor-pointer"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {step === "register" && (
            <form onSubmit={handleScholarRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Full Name (As on ID / Certificate) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Maung Aung Kyaw"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Verified Email *
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={email}
                    className="w-full rounded-xl bg-zinc-950/60 border border-zinc-800 px-3.5 py-2.5 text-sm text-amber-300 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Phone (Viber / Telegram) *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xxxxxxxxx"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    NRC / ID Number
                  </label>
                  <input
                    type="text"
                    value={nrc}
                    onChange={(e) => setNrc(e.target.value)}
                    placeholder="e.g., 12/LaMaNa(N)123456"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Education Background
                  </label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g., B.C.Sc / High School / University"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    City / Township &amp; Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Yangon"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3 py-2.5 text-sm text-white"
                    />
                    <select
                      value={learningMode}
                      onChange={(e) => setLearningMode(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-2.5 py-2.5 text-sm text-white"
                    >
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Profile / Passport Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-400 hover:file:bg-zinc-700 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Scholarship Motivation &amp; Goals *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us why you are applying for the MOS Official Certification Scholarship and how you plan to use your skills..."
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submittingApp}
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-zinc-950 font-bold py-3 px-4 transition cursor-pointer"
              >
                {submittingApp
                  ? "Submitting Application..."
                  : "Submit Scholar Application \u2192"}
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-zinc-500 mt-8">
        Coding Cloud Best IT Solution &bull; MOS Scholarship &amp; Training Portal
      </p>
    </div>
  );
}