import Link from "next/link";

const pillars = [
  {
    tag: "Division 01",
    title: "IT & Coding Training Academy",
    description:
      "Practical, project-based education for kids, youth, university students, and aspiring developers—ranging from visual coding and office/data skills to Python and full-stack Next.js engineering.",
    points: [
      "Hands-on labs and real capstone projects",
      "Online (Live Zoom) & In-Person learning options",
      "MOS certification & career-focused mentorship",
    ],
  },
  {
    tag: "Division 02",
    title: "Enterprise IT Solutions",
    description:
      "Reliable software engineering tailored for businesses, schools, and growing organizations—built with modern web technologies, clean architecture, and cloud deployment.",
    points: [
      "Custom web & business management systems (ERP)",
      "Responsive corporate websites & cloud hosting",
      "Workflow automation & legacy system upgrades",
    ],
  },
];

const values = [
  {
    title: "Practical Over Theory",
    desc: "We focus on skills and systems that work in real classrooms, real offices, and real production environments.",
  },
  {
    title: "Clarity & Clean Craft",
    desc: "From readable codebases to clear syllabus steps and transparent communication, we keep things structured and dependable.",
  },
  {
    title: "Growth For Everyone",
    desc: "Whether a young learner is writing their first line of logic or a company is digitizing operations, we meet them where they are.",
  },
  {
    title: "Long-Term Partnership",
    desc: "We support learners beyond class completion and help business clients scale smoothly as their needs evolve.",
  },
];

const workflowSteps = [
  {
    step: "01",
    title: "Understand & Assess",
    detail:
      "We listen to your learning goals, scholarship eligibility, or business workflow requirements before recommending a path.",
  },
  {
    step: "02",
    title: "Plan & Structure",
    detail:
      "Whether it is a multi-week course roadmap or a custom system architecture, we set clear milestones and expectations.",
  },
  {
    step: "03",
    title: "Build & Practice",
    detail:
      "Students build hands-on projects with guidance; business clients get iterative development and testing.",
  },
  {
    step: "04",
    title: "Launch & Support",
    detail:
      "Graduates leave with portfolio work and certificates, while software solutions deploy cleanly with ongoing support.",
  },
];

export default function AboutPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 md:py-20 space-y-20">
      {/* Hero Section */}
      <section className="max-w-3xl">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          About Coding Cloud Best IT Solution
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
          Bridging <span className="text-amber-400">Tech Education</span> &amp;{" "}
          <span className="text-amber-400">Modern Software</span>
        </h1>
        <p className="mt-5 text-base md:text-lg text-neutral-400 leading-relaxed">
          Coding Cloud Best IT Solution operates across two connected pillars:{" "}
          <strong className="text-neutral-200">IT &amp; Coding Training</strong>{" "}
          that equips learners with job-ready technical skills, and{" "}
          <strong className="text-neutral-200">Enterprise IT Solutions</strong>{" "}
          that helps organizations run smarter with custom web and management
          systems.
        </p>
      </section>

      {/* Dual Divisions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {pillars.map((pillar) => (
          <div
            key={pillar.title}
            className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 hover:border-amber-400/50 transition flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-amber-400/15 text-amber-400 border border-amber-400/30 mb-4">
                {pillar.tag}
              </span>
              <h2 className="text-2xl font-bold text-white">{pillar.title}</h2>
              <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                {pillar.description}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-neutral-300">
                {pillar.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800">
              <Link
                href={pillar.tag === "Division 01" ? "/training" : "/solutions"}
                className="inline-flex items-center text-sm font-bold text-amber-400 hover:text-amber-300 transition"
              >
                {pillar.tag === "Division 01"
                  ? "Explore Training Programs →"
                  : "Explore IT Solutions →"}
              </Link>
            </div>
          </div>
        ))}
      </section>

      {/* Core Values */}
      <section>
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            What Guides Us
          </p>
          <h2 className="mt-1 text-2xl md:text-4xl font-extrabold text-white">
            Our Core <span className="text-amber-400">Principles</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6"
            >
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="mt-2.5 text-xs md:text-sm text-neutral-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How We Work */}
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-8 md:p-10">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Our Process
          </p>
          <h2 className="mt-1 text-2xl md:text-3xl font-extrabold text-white">
            How We Work With Students &amp; Clients
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {workflowSteps.map((w) => (
            <div
              key={w.step}
              className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 space-y-2"
            >
              <span className="text-xs font-extrabold text-amber-400 tracking-wider">
                STEP {w.step}
              </span>
              <h3 className="text-base font-bold text-white">{w.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {w.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Company Overview & Direct Channels */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Organization Profile
          </p>
          <h2 className="text-2xl font-bold text-white">
            Coding Cloud Best IT Solution
          </h2>
          <p className="text-sm text-neutral-300 leading-relaxed">
            We serve learners seeking structured foundations in programming,
            web development, office productivity, and certification tracks—as
            well as organizations looking for dependable web applications,
            management tools, and digital transformation support.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-800 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Location / Operations
              </p>
              <p className="mt-1 text-neutral-200 font-medium">
                Yangon, Myanmar (Online &amp; Local)
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Support Hours
              </p>
              <p className="mt-1 text-neutral-200 font-medium">
                Mon – Sat: 9:00 AM – 6:00 PM
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Admissions Email
              </p>
              <p className="mt-1 text-neutral-200 font-medium">
                admissions@codingcloud.edu.mm
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Solutions Email
              </p>
              <p className="mt-1 text-neutral-200 font-medium">
                solutions@codingcloud.com.mm
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-amber-400/40 bg-gradient-to-br from-neutral-900 via-neutral-900 to-amber-950/30 p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/15 text-amber-400 border border-amber-400/30">
              Get Started
            </span>
            <h3 className="text-2xl font-bold text-white">
              Ready to Learn or Build With Us?
            </h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Apply for our MOS scholarship, check course schedules, or start a
              conversation about your software project.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/contact"
              className="flex-1 text-center py-3 px-5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition"
            >
              Contact Us →
            </Link>
            <Link
              href="/training"
              className="flex-1 text-center py-3 px-5 rounded-xl border border-neutral-700 text-neutral-200 text-sm font-semibold hover:border-amber-400 hover:text-amber-400 transition"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}