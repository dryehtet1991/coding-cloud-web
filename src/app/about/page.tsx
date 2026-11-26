import Link from "next/link";

const coreValues = [
  {
    number: "01",
    title: "Practical, Hands-On Excellence",
    description:
      "Whether teaching a student their first line of code or deploying an enterprise ERP system, we prioritize real-world usability over theory alone.",
  },
  {
    number: "02",
    title: "Bridge Between Education & Industry",
    description:
      "Our training curriculum is directly shaped by the software engineering challenges our IT solutions team solves every day.",
  },
  {
    number: "03",
    title: "Reliable, Scalable Engineering",
    description:
      "We build clean, maintainable web applications and business systems designed to grow smoothly alongside your organization.",
  },
  {
    number: "04",
    title: "Accessible Opportunity for Learners",
    description:
      "Through structured mentorship and initiatives like our Microsoft Office Certification Scholarship, we help learners earn globally recognized credentials.",
  },
];

export default function AboutPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 md:py-20">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          Who We Are
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
          Building Tech Talent &amp;{" "}
          <span className="text-amber-400">Digital Solutions</span>
        </h1>
        <p className="mt-5 text-base md:text-lg text-neutral-400 leading-relaxed">
          Coding Cloud Best IT Solution is a dual-division technology
          organization dedicated to developing skilled software professionals
          and delivering dependable custom software for modern businesses.
        </p>
      </div>

      {/* Mission & Vision Split */}
      <section className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Our Mission
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Empowering People &amp; Organizations Through Technology
          </h2>
          <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
            We exist to close the gap between classroom learning and real-world
            software production—equipping students with job-ready technical
            skills while helping schools, startups, and enterprises modernize
            their operations with custom web applications.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Our Vision
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            A Trusted Hub for Learning &amp; Software Innovation
          </h2>
          <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
            To become a leading technology partner recognized for nurturing
            confident developers, certified digital professionals, and high-impact
            software systems that drive sustainable growth.
          </p>
        </div>
      </section>

      {/* Two Divisions Synergy Section */}
      <section className="mt-16 rounded-2xl border border-amber-400/25 bg-neutral-900/50 p-8 md:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            How We Operate
          </p>
          <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-white">
            Two Integrated Divisions, One Standard of Quality
          </h2>
          <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
            By combining an active software development practice with an IT
            training academy, both divisions continuously strengthen each other.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-6">
            <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/25">
              Division 01
            </span>
            <h3 className="mt-3 text-xl font-bold text-white">
              IT &amp; Coding Training Academy
            </h3>
            <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
              From young learners starting with Scratch and ICT to aspiring
              developers mastering Python, databases, and full-stack Next.js
              engineering, our instructors teach with real project workflows.
            </p>
            <div className="mt-5">
              <Link
                href="/training"
                className="text-sm font-semibold text-amber-400 hover:text-amber-300 transition"
              >
                Explore Training Programs &rarr;
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-6">
            <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/25">
              Division 02
            </span>
            <h3 className="mt-3 text-xl font-bold text-white">
              Enterprise IT Solutions
            </h3>
            <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
              Our engineering team designs, builds, and deploys custom web
              applications, management dashboards, ERP systems, and corporate
              websites tailored to each client&apos;s exact workflow.
            </p>
            <div className="mt-5">
              <Link
                href="/solutions"
                className="text-sm font-semibold text-amber-400 hover:text-amber-300 transition"
              >
                Explore IT Solutions &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Grid */}
      <section className="mt-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            What Guides Us
          </p>
          <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-white">
            Our Core Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coreValues.map((value) => (
            <div
              key={value.number}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-7 hover:border-amber-400/50 transition"
            >
              <span className="text-xs font-bold text-amber-400">
                {value.number}
              </span>
              <h3 className="mt-2 text-lg font-bold text-white">
                {value.title}
              </h3>
              <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-16 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-neutral-900 via-neutral-900 to-amber-950/30 p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">
            Ready to learn with us or build your next software project?
          </h2>
          <p className="mt-2 text-sm text-neutral-400 max-w-xl">
            Reach out to our team for course enrollment, scholarship inquiries,
            or a custom IT solution proposal.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-6 py-3 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition shrink-0"
        >
          Contact Us Today &rarr;
        </Link>
      </section>
    </main>
  );
}