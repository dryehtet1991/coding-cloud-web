import Link from "next/link";

const courses = [
  {
    slug: "programming-python",
    category: "Core Programming",
    level: "Beginner to Intermediate",
    duration: "8 Weeks",
    title: "Programming Fundamentals & Python",
    description:
      "Build a rock-solid foundation in computational thinking, algorithms, data structures, and practical Python scripting.",
    highlights: [
      "Variables, Control Flow & Functions",
      "Object-Oriented Programming (OOP)",
      "File Handling & Data Processing",
      "Capstone Console & Automation Project",
    ],
  },
  {
    slug: "fullstack-web",
    category: "Web Engineering",
    level: "Intermediate",
    duration: "12 Weeks",
    title: "Full-Stack Web Development (Next.js)",
    description:
      "Master modern web architecture from responsive UI design to backend APIs, authentication, and database integration.",
    highlights: [
      "HTML, Tailwind CSS & TypeScript",
      "React & Next.js App Router",
      "REST APIs & Database Design (Prisma / SQL)",
      "Production Deployment & Git Workflow",
    ],
  },
  {
    slug: "kids-youth-computing",
    category: "Young Learners",
    level: "Beginner",
    duration: "6 Weeks / Term",
    title: "Kids & Youth Computing (Scratch & ICT)",
    description:
      "Interactive, project-based classes designed to spark creativity, logical problem-solving, and digital literacy.",
    highlights: [
      "Visual Block Coding & Game Design in Scratch",
      "Essential Computer Hardware & Software Concepts",
      "Safe Digital Citizenship & Productivity Tools",
      "Introductory Web & Logic Challenges",
    ],
  },
  {
    slug: "databases-office-analytics",
    category: "Productivity & Data",
    level: "All Levels",
    duration: "6 Weeks",
    title: "Spreadsheets, Data Modeling & Databases",
    description:
      "Learn how to structure, analyze, and automate business and academic data using spreadsheets and relational databases.",
    highlights: [
      "Advanced Formulas, Pivot Tables & Dashboards",
      "Relational Database Design & SQL Queries",
      "Data Validation & Reporting Automation",
      "Real-World Business Case Studies",
    ],
  },
];

export default function TrainingPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 md:py-20">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          IT &amp; Coding Academy
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Practical <span className="text-amber-400">Training Programs</span>
        </h1>
        <p className="mt-4 text-base md:text-lg text-neutral-400 leading-relaxed">
          Industry-aligned courses taught through hands-on projects, small class
          sizes, and step-by-step mentorship for students and aspiring developers.
        </p>
      </div>

      {/* Key Highlights Bar */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Learning Format
          </p>
          <p className="mt-1 text-sm font-medium text-neutral-200">
            Online (Live Interactive) &amp; In-Person
          </p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Teaching Approach
          </p>
          <p className="mt-1 text-sm font-medium text-neutral-200">
            100% Hands-On Labs &amp; Capstone Projects
          </p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Certification
          </p>
          <p className="mt-1 text-sm font-medium text-neutral-200">
            Course Completion Certificate &amp; Portfolio
          </p>
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        {courses.map((course) => (
          <div
            key={course.slug}
            className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 hover:border-amber-400/60 transition flex flex-col justify-between"
          >
            <div>
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-5">
                <span className="px-2.5 py-1 rounded-md bg-amber-400/10 text-amber-400 border border-amber-400/25">
                  {course.category}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300">
                  {course.level}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300">
                  {course.duration}
                </span>
              </div>

              <h2 className="text-2xl font-bold text-white">{course.title}</h2>
              <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                {course.description}
              </p>

              {/* Curriculum Highlights */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                  What You Will Learn
                </p>
                <ul className="space-y-2 text-sm text-neutral-300">
                  {course.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row gap-3">
              <Link
                href={`/training/${course.slug}`}
                className="flex-1 inline-flex items-center justify-center py-2.5 px-4 rounded-xl border border-amber-400/50 bg-amber-400/10 text-amber-300 text-sm font-semibold hover:bg-amber-400 hover:text-neutral-950 transition"
              >
                View Syllabus
              </Link>
              <Link
                href={`/contact?course=${course.slug}`}
                className="flex-1 inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-amber-400 text-neutral-950 text-sm font-semibold hover:bg-amber-300 transition"
              >
                Enroll Now &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Consultation CTA Banner */}
      <div className="mt-16 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-neutral-900 via-neutral-900 to-amber-950/30 p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-white">
            Not sure which course fits your goals?
          </h3>
          <p className="mt-2 text-sm text-neutral-400 max-w-xl">
            Get free academic counseling or request custom corporate and school
            group training tailored to your team&apos;s skill level.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-6 py-3 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition shrink-0"
        >
          Book a Free Consultation
        </Link>
      </div>

      {/* Hot News Section */}
      <section className="mt-16">
        <div className="flex items-center gap-3 mb-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-neutral-950">
            <span className="w-2 h-2 rounded-full bg-neutral-950 animate-pulse" />
            Hot News
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Latest Announcements &amp; Scholarships
          </h2>
        </div>

        <div className="rounded-2xl border-2 border-amber-400/60 bg-neutral-900/90 p-8 md:p-10 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="px-3 py-1 rounded-md bg-amber-400/15 text-amber-400 border border-amber-400/30">
                  Scholarship Open Now
                </span>
                <span className="px-3 py-1 rounded-md bg-neutral-800 text-neutral-300">
                  Limited Seats Available
                </span>
              </div>

              <h3 className="text-2xl md:text-3xl font-bold text-white">
                Microsoft Office Official Certification{" "}
                <span className="text-amber-400">Scholarship Program</span>
              </h3>

              <p className="text-sm md:text-base text-neutral-300 leading-relaxed">
                Coding Cloud Best IT Solution is now accepting applications for
                our <strong className="text-white">Microsoft Office Specialist (MOS)</strong>{" "}
                Official Certification Scholarship. Selected candidates will
                receive guided exam preparation and official certification exam
                support to earn globally recognized credentials in Word, Excel,
                and PowerPoint.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm text-neutral-300">
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  Official Microsoft Office Exam Preparation
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  Exam Fee Scholarship Coverage
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  Word, Excel &amp; PowerPoint Certification Tracks
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  Open to Students &amp; Early-Career Professionals
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link
                href="/contact?subject=mos-scholarship"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition text-center"
              >
                Apply for Scholarship &rarr;
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-neutral-700 text-neutral-300 text-sm font-semibold hover:border-amber-400/50 hover:text-amber-300 transition text-center"
              >
                Ask Eligibility Details
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}