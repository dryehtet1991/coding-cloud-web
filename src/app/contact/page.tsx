"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ContactForm() {
  const searchParams = useSearchParams();

  const [inquiryType, setInquiryType] = useState("mos-scholarship");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Student / Scholarship Fields
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [nrc, setNrc] = useState("");
  const [education, setEducation] = useState("Undergraduate / University Student");
  const [city, setCity] = useState("");
  const [learningMode, setLearningMode] = useState("Online (Live Zoom)");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // IT Solution Client Fields
  const [companyName, setCompanyName] = useState("");
  const [projectBudget, setProjectBudget] = useState("To be discussed");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const isSolution = inquiryType.startsWith("solution:");

  useEffect(() => {
    const subject = searchParams.get("subject");
    const course = searchParams.get("course");
    const solution = searchParams.get("solution");
    const queryEmail = searchParams.get("email");

    if (subject === "mos-scholarship") {
      setInquiryType("mos-scholarship");
    } else if (course) {
      setInquiryType(`course:${course}`);
    } else if (solution) {
      setInquiryType(`solution:${solution}`);
    }

    if (queryEmail) {
      setEmail(queryEmail.trim().toLowerCase());
    } else {
      const savedEmail = localStorage.getItem("cc_scholar_email");
      if (savedEmail) {
        setEmail(savedEmail.trim().toLowerCase());
      }
    }
  }, [searchParams]);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setErrorMsg("");

    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg("Passport photo size must be smaller than 4MB.");
      e.target.value = "";
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("inquiryType", inquiryType);
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("message", message);

      if (isSolution) {
        formData.append("companyName", companyName);
        formData.append("projectBudget", projectBudget);
      } else {
        formData.append("gender", gender);
        formData.append("dob", dob);
        formData.append("nrc", nrc);
        formData.append("education", education);
        formData.append("city", city);
        formData.append("learningMode", learningMode);
        if (photoFile) {
          formData.append("photo", photoFile);
        }
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not send your request.");
        setSubmitting(false);
        return;
      }

      if (!isSolution && email.trim()) {
        localStorage.setItem("cc_scholar_email", email.trim().toLowerCase());
      }

      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSubmitted(false);
    setFullName("");
    setPhone("");
    setDob("");
    setNrc("");
    setCity("");
    setPhotoFile(null);
    setPhotoPreview(null);
    setCompanyName("");
    setMessage("");
    setErrorMsg("");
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
          has received your details and will contact you via phone or email
          shortly.
        </p>
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          {!isSolution && (
            <Link
              href="/scholar/dashboard"
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition"
            >
              Go to Scholar Dashboard &rarr;
            </Link>
          )}
          <button
            type="button"
            onClick={resetForm}
            className="px-5 py-2.5 rounded-xl border border-neutral-700 text-neutral-200 text-sm font-semibold hover:border-amber-400 transition cursor-pointer"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 md:p-8 space-y-6"
    >
      {/* Program / Category Dropdown */}
      <div>
        <label
          htmlFor="inquiryType"
          className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
        >
          Program / Inquiry Category *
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
            <option value="solution:system-modernization">
              IT Solution: Legacy System Upgrade &amp; Automation
            </option>
          </optgroup>
          <optgroup label="General">
            <option value="consultation">
              Free Academic / Project Consultation
            </option>
          </optgroup>
        </select>
      </div>

      {/* Full Name */}
      <div>
        <label
          htmlFor="fullName"
          className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
        >
          Full Name (As on Certificate / ID) *
        </label>
        <input
          id="fullName"
          type="text"
          required
          placeholder="e.g., Maung Aung Kyaw"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* Email & Phone Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
          >
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="e.g., aungkyaw@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
          >
            Phone No. (Viber / Telegram) *
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="e.g., 09-XXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Conditional Section: IT Solution vs Student / Scholarship */}
      {isSolution ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="companyName"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
            >
              Company / Organization Name
            </label>
            <input
              id="companyName"
              type="text"
              placeholder="e.g., Apex Trading Co., Ltd."
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="projectBudget"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
            >
              Estimated Timeline / Budget
            </label>
            <select
              id="projectBudget"
              value={projectBudget}
              onChange={(e) => setProjectBudget(e.target.value)}
              className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="To be discussed">To be discussed</option>
              <option value="Urgent (Within 1 Month)">
                Urgent (Within 1 Month)
              </option>
              <option value="Standard (1 - 3 Months)">
                Standard (1 - 3 Months)
              </option>
              <option value="Enterprise / Long-Term">
                Enterprise / Long-Term
              </option>
            </select>
          </div>
        </div>
      ) : (
        <>
          {/* Date of Birth & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="dob"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                Date of Birth *
              </label>
              <input
                id="dob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none [color-scheme:dark]"
              />
            </div>

            <div>
              <label
                htmlFor="gender"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                Gender *
              </label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          {/* NRC / ID & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="nrc"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                NRC / Passport No. (For Exam Cert)
              </label>
              <input
                id="nrc"
                type="text"
                placeholder="e.g., 12/KaMaYa(N)123456"
                value={nrc}
                onChange={(e) => setNrc(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                City / Township *
              </label>
              <input
                id="city"
                type="text"
                required
                placeholder="e.g., Yangon / Mandalay"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Educational Background & Preferred Learning Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="education"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                Educational Background *
              </label>
              <select
                id="education"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Primary / Middle School Student">
                  Primary / Middle School Student
                </option>
                <option value="High School / Matriculation">
                  High School / Matriculation
                </option>
                <option value="Undergraduate / University Student">
                  Undergraduate / University Student
                </option>
                <option value="Diploma / Associate Degree">
                  Diploma / Associate Degree
                </option>
                <option value="Bachelor's Degree Graduate">
                  Bachelor&apos;s Degree Graduate
                </option>
                <option value="Master's Degree or Higher">
                  Master&apos;s Degree or Higher
                </option>
                <option value="Working Professional">
                  Working Professional
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="learningMode"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
              >
                Preferred Learning Mode
              </label>
              <select
                id="learningMode"
                value={learningMode}
                onChange={(e) => setLearningMode(e.target.value)}
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Online (Live Zoom)">Online (Live Zoom)</option>
                <option value="In-Person (Campus)">In-Person (Campus)</option>
                <option value="Flexible / Either">Flexible / Either</option>
              </select>
            </div>
          </div>

          {/* Upload Passport Size Photo */}
          <div>
            <label
              htmlFor="photo"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
            >
              Upload Passport Size Photo (JPG / PNG, Max 4MB)
            </label>
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-neutral-700 bg-neutral-950 p-4">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Passport preview"
                  className="w-16 h-20 object-cover rounded-lg border border-amber-400/50 shrink-0"
                />
              ) : (
                <div className="w-16 h-20 rounded-lg border border-neutral-800 bg-neutral-900 flex items-center justify-center text-[10px] text-neutral-500 text-center px-1 shrink-0">
                  35x45 mm
                </div>
              )}

              <div className="flex-1 min-w-0">
                <input
                  id="photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="block w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-400 file:text-neutral-950 hover:file:bg-amber-300 file:cursor-pointer cursor-pointer"
                />
                <p className="mt-1.5 text-[11px] text-neutral-500">
                  Clear front-facing photo for student registration &amp; MOS
                  exam profile.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Details / Message */}
      <div>
        <label
          htmlFor="message"
          className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2"
        >
          {isSolution
            ? "Project Requirements & Goals *"
            : "Learning Goals / Scholarship Statement *"}
        </label>
        <textarea
          id="message"
          rows={4}
          required
          placeholder={
            isSolution
              ? "Describe the features, user roles, or business workflow you want to build..."
              : "Tell us about your current computer/coding experience, why you are applying for the MOS scholarship, or your preferred class schedule..."
          }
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
          ? "Submitting..."
          : isSolution
          ? "Request Project Consultation \u2192"
          : "Submit Application / Registration \u2192"}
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
          Admissions &amp; Project Inquiries
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Apply or <span className="text-amber-400">Get In Touch</span>
        </h1>
        <p className="mt-4 text-base md:text-lg text-neutral-400 leading-relaxed">
          Register for our Microsoft Office Official Certification Scholarship,
          enroll in a coding program, or request a custom software consultation.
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
                  admissions@codingcloud.org
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Enterprise IT Solutions
                </p>
                <p className="mt-1 text-neutral-300">
                  solutions@codingcloud.org
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Phone / Viber / Telegram
                </p>
                <p className="mt-1 text-neutral-300">+95 9 780 043 898</p>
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
              Application Checklist
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-300 leading-relaxed">
              <li>
                &bull; Enter your full name accurately as it should appear on
                your official certificate.
              </li>
              <li>
                &bull; Provide an active Viber or Telegram phone number for
                quick interview/schedule updates.
              </li>
              <li>
                &bull; Upload a clear passport-size photo (JPG or PNG under
                4MB).
              </li>
            </ul>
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
