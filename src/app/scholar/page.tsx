"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ScholarPortalPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loadingSend, setLoadingSend] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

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
        setSecondsLeft(300); // 5 minutes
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
          router.push(
            `/contact?subject=mos-scholarship&email=${encodeURIComponent(
              normalizedEmail
            )}`
          );
        }
      }
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setLoadingVerify(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between px-4 py-10">
      <div className="max-w-md w-full mx-auto my-auto">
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
              Scholar Login / Register
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">
              Sign in with a 6-digit email OTP to apply for a scholarship or
              track your application status.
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

          {step === "email" ? (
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
          ) : (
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
        </div>
      </div>

      <p className="text-center text-xs text-zinc-500 mt-8">
        Coding Cloud Best IT Solution &bull; MOS Scholarship &amp; Training Portal
      </p>
    </div>
  );
}