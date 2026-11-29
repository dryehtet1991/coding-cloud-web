"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [inquiryType, setInquiryType] = useState("Training Enrollment");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [learningMode, setLearningMode] = useState("Online");
  const [companyName, setCompanyName] = useState("");
  const [projectBudget, setProjectBudget] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!fullName.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg(
        "Please fill in your Full Name, Email, Phone number, and Message."
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("inquiryType", inquiryType);
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim().toLowerCase());
      formData.append("phone", phone.trim());
      formData.append("city", city.trim());
      formData.append("learningMode", learningMode);
      formData.append("companyName", companyName.trim());
      formData.append("projectBudget", projectBudget.trim());
      formData.append("message", message.trim());

      const res = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit your inquiry.");
      } else {
        setSuccessMsg(
          "Thank you! Your inquiry has been received. Our team will contact you shortly."
        );
        setFullName("");
        setEmail("");
        setPhone("");
        setCity("");
        setCompanyName("");
        setProjectBudget("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error while submitting your inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const isSoftwareInquiry = inquiryType === "IT & Software Solutions Inquiry";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="space-y-3">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest px-3.5 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/30">
            Course Enrollment &amp; Project Inquiries
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Enroll or <span className="text-amber-400">Get In Touch</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
            Enroll in our programming and IT training classes, or submit an
            application / software development inquiry. Looking for the MOS
            Scholarship? Visit the{" "}
            <Link
              href="/scholar"
              className="text-amber-400 font-semibold hover:underline"
            >
              Scholar Portal
            </Link>
            .
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">
              Direct Contact Channels
            </h2>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Course Admissions
              </p>
              <p className="text-sm text-zinc-300">admissions@codingcloud.org</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Software &amp; IT Solutions
              </p>
              <p className="text-sm text-zinc-300">solutions@codingcloud.org</p>
            </div>

            <div className="border-t border-zinc-800 pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Scholarship Applicants
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Scholarship registration and status tracking are handled in the
                dedicated Scholar Portal.
              </p>
              <Link
                href="/scholar"
                className="inline-block mt-1 text-xs font-bold text-amber-400 hover:underline"
              >
                Go to Scholar Login / Register &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column: Enrollment & Inquiry Form */}
          <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8">
            {successMsg && (
              <div className="mb-5 rounded-xl bg-emerald-950/60 border border-emerald-700/60 px-4 py-3 text-sm text-emerald-200">
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="mb-5 rounded-xl bg-red-950/70 border border-red-700/70 px-4 py-3 text-sm text-red-200">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                  Inquiry / Enrollment Type *
                </label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-amber-400/50 focus:border-amber-400 focus:outline-none px-4 py-3 text-sm text-white"
                >
                  <option value="Training Enrollment">
                    Training Course Enrollment (Python, Web, Computing)
                  </option>
                  <option value="IT & Software Solutions Inquiry">
                    Application / Custom Software &amp; IT Solutions Inquiry
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Full Name *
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
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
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
                    City / Township
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Yangon / Mandalay"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              {isSoftwareInquiry ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Organization / Business Name
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your company or school name"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Estimated Budget / Timeline
                    </label>
                    <input
                      type="text"
                      value={projectBudget}
                      onChange={(e) => setProjectBudget(e.target.value)}
                      placeholder="e.g., 1-2 months"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Preferred Learning Mode
                  </label>
                  <select
                    value={learningMode}
                    onChange={(e) => setLearningMode(e.target.value)}
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Course Name / Application Inquiry Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which course you want to enroll in, or share details about the application / software system you need..."
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-zinc-950 font-bold py-3 px-4 transition cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Inquiry \u2192"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}