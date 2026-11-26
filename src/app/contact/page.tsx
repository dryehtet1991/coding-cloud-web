"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function ContactForm() {
  const searchParams = useSearchParams();
  const [inquiryType, setInquiryType] = useState("mos-scholarship");
  const [fullName, setFullName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const subject = searchParams.get("subject");
    const course = searchParams.get("course");

    if (subject === "mos-scholarship") {
      setInquiryType("mos-scholarship");
    } else if (course) {
      setInquiryType(`course:${course}`);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          fullName,
          emailOrPhone,
          message,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not send your request.");
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-amber-400/50 bg-neutral-900/90 p-8 md:p-10 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-400 flex items-center justify-center mx-auto text-2xl font-bold">
          &#10003;
        </div>
        <h3 className="text-2xl font-bold text-white">
          Application / Inquiry Received
        </h3>
        <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
          Thank you,{" "}
          <span className="text-white font-semibold">{fullName}</span>. Our
          team at{" "}
          <span className="text-amber-400">Coding Cloud Best IT Solution</span>{" "}
          has received your request and will reach out to you shortly.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setEmailOrPhone("");
              setMessage("");
              setErrorMsg("");
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 space-y-6"
    >
      <div>
        <label
          htmlFor="inquiryType"
          className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
        >
          Inquiry Category / Program
        </label>
        <select
          id="inquiryType"
          value={inquiryType}
          onChange={(e) => setInquiryType(e.target.value)}
          className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
        >
          <optgroup label="Hot News & Scholarships">
            <option value="mos-scholarship">
              Microsoft Office Official Certification Scholarship
            </option>
          </optgroup>
          <optgroup label="Training Courses">
            <option value="course:programming-python">
              Course: Programming Fundamentals &amp; Python
            </option>
            <option value="course:fullstack-web">
              Course: Full-Stack Web Development (Next.js)
            </option>
            <option value="course:kids-youth-computing">
              Course: Kids &amp; Youth Computing (Scratch &amp; ICT)
            </option>
            <option value="course:databases-office-analytics">
              Course: Spreadsheets, Data Modeling &amp; Databases
            </option>
          </optgroup>
          <optgroup label="Enterprise IT Solutions">
            <option value="solution:custom-web-app">
              IT Solution: Custom Web / Mobile Application
            </option>
            <option value="solution:erp-system">
              IT Solution: School, Warehouse &amp; Business ERP
            </option>
            <option value="solution:corporate-website">
              IT Solution: Corporate Website &amp; Cloud Deployment
            </option>
          </optgroup>
          <optgroup label="General">
            <option value="consultation">
              Free Academic / Project Consultation
            </option>
          </optgroup>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
          >
            Full Name *
          </label>
          <input
            id="fullName"
            type="text"
            required
            placeholder="e.g., Aung Kyaw"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emailOrPhone"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
          >
            Phone Number or Email *
          </label>
          <input
            id="emailOrPhone"
            type="text"
            required
            placeholder="e.g., 09-XXXXXXXXX or name@email.com"
            value={emailOrPhone}
            onChange={(e) => setEmailOrPhone(e.target.value)}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
        >
          Details / Message *
        </label>
        <textarea
          id="message"
          rows={5}
          required
          placeholder="Tell us about your learning goals, MOS scholarship background, or business software requirements..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {errorMsg && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 px-6 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 disabled:opacity-60 transition cursor-pointer"
      >
        {submitting
          ? "Sending..."
          : "Submit Application / Inquiry \u2192"}
      </button>
    </form>
  );
}

export default function ContactPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 md:py-20">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          Get In Touch
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Contact <span className="text-amber-400">Coding Cloud</span>
        </h1>
        <p className="mt-4 text-base md:text-lg text-neutral-400 leading-relaxed">
          Apply for our Microsoft Office Official Certification Scholarship,
          enroll in a training program, or discuss a custom software project
          with our engineering team.
        </p>
      </div>

      {/* Main Grid: Contact Info + Form */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Direct Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-7 space-y-5">
            <h2 className="text-lg font-bold text-white">
              Direct Contact Channels
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Admissions &amp; Scholarships
                </p>
                <p className="mt-1 text-neutral-300">
                  admissions@codingcloud.edu.mm
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Enterprise IT Solutions
                </p>
                <p className="mt-1 text-neutral-300">
                  solutions@codingcloud.com.mm
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Phone / Viber / Telegram
                </p>
                <p className="mt-1 text-neutral-300">+95 9 000 000 000</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Office Hours
                </p>
                <p className="mt-1 text-neutral-300">
                  Monday – Saturday: 9:00 AM – 6:00 PM
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              MOS Scholarship Tip
            </p>
            <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
              When applying for the Microsoft Office Official Certification
              Scholarship, please mention your current education or work status
              and which exam track (Word, Excel, or PowerPoint) you are
              interested in.
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Form */}
        <div className="lg:col-span-7">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 text-sm text-neutral-400">
                Loading application form...
              </div>
            }
          >
            <ContactForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}