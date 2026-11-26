import Link from "next/link";

const solutions = [
  {
    slug: "custom-web-app",
    tag: "Web & Mobile Engineering",
    title: "Custom Web & Mobile Applications",
    description:
      "Tailor-made, high-performance web applications built with modern frameworks like Next.js and React to automate your unique business workflows.",
    deliverables: [
      "Customer Portals & SaaS Platforms",
      "Internal Workflow & Approval Dashboards",
      "REST / GraphQL APIs & Third-Party Integrations",
      "Role-Based Access Control & Secure Authentication",
    ],
  },
  {
    slug: "erp-system",
    tag: "Operations & Management",
    title: "School, Warehouse & Business ERP Systems",
    description:
      "Centralized management systems that replace scattered spreadsheets with real-time inventory, billing, student records, and financial reporting.",
    deliverables: [
      "School & Training Center Management (SIS)",
      "Inventory, POS & Warehouse Stock Tracking",
      "HR, Attendance & Payroll Automation",
      "Real-Time Analytics & Exportable Reports",
    ],
  },
  {
    slug: "corporate-website",
    tag: "Brand & Digital Presence",
    title: "Corporate Websites & Cloud Deployment",
    description:
      "Fast, SEO-ready, mobile-responsive company websites backed by reliable cloud hosting, SSL security, and ongoing technical maintenance.",
    deliverables: [
      "Custom UI/UX Design & Brand Alignment",
      "Search Engine Optimization (SEO) & Speed Tuning",
      "Cloud Hosting, Domain & SSL Configuration",
      "Content Management & Ongoing Technical Support",
    ],
  },
  {
    slug: "system-modernization",
    tag: "Consulting & Automation",
    title: "Legacy System Upgrade & Process Automation",
    description:
      "Transform manual paper processes or outdated desktop software into modern, cloud-accessible web tools your team can use anywhere.",
    deliverables: [
      "Database Migration & Data Cleanup",
      "Automated Email, Invoice & Report Generation",
      "System Architecture Audit & Security Hardening",
      "Staff Onboarding & Technical Documentation",
    ],
  },
];

const deliveryProcess = [
  {
    step: "01",
    title: "Discovery & Requirement Analysis",
    detail:
      "We map out your exact business workflows, user roles, and project goals before writing a single line of code.",
  },
  {
    step: "02",
    title: "UI/UX Prototype & Architecture",
    detail:
      "You review clear screen wireframes and system structure so there are no surprises during development.",
  },
  {
    step: "03",
    title: "Agile Build & Weekly Demos",
    detail:
      "Our engineers build in modular milestones with regular progress previews and feedback checkpoints.",
  },
  {
    step: "04",
    title: "Deployment, Training & Support",
    detail:
      "We launch on production cloud servers, train your staff, and provide dependable post-launch maintenance.",
  },
];

export default function SolutionsPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 md:py-20">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          Enterprise IT Solutions
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
          Custom Software Built for{" "}
          <span className="text-amber-400">Real Operations</span>
        </h1>
        <p className="mt-4 text-base md:text-lg text-neutral-400 leading-relaxed">
          We design, engineer, and deploy reliable web applications, ERP
          platforms, and corporate websites tailored to help your organization
          operate faster and scale with confidence.
        </p>
      </div>

      {/* Solutions Grid */}
      <section className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        {solutions.map((item) => (
          <div
            key={item.slug}
            className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 hover:border-amber-400/60 transition flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/25 mb-4">
                {item.tag}
              </span>

              <h2 className="text-2xl font-bold text-white">{item.title}</h2>
              <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                {item.description}
              </p>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                  Key Capabilities
                </p>
                <ul className="space-y-2 text-sm text-neutral-300">
                  {item.deliverables.map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800">
              <Link
                href={`/contact?solution=${item.slug}`}
                className="inline-flex items-center justify-center w-full py-3 px-5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition"
              >
                Request a Project Quote &rarr;
              </Link>
            </div>
          </div>
        ))}
      </section>

      {/* How We Build Section */}
      <section className="mt-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Engineering Workflow
          </p>
          <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-white">
            How We Deliver Your Software
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            A transparent, step-by-step development process from initial idea to
            live production launch.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {deliveryProcess.map((phase) => (
            <div
              key={phase.step}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/30 text-xs font-bold text-amber-400">
                {phase.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-white">
                {phase.title}
              </h3>
              <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                {phase.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack Strip */}
      <section className="mt-16 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Modern Technology Stack
          </p>
          <p className="mt-1 text-sm text-neutral-300">
            Next.js &bull; React &bull; TypeScript &bull; Node.js &bull;
            PostgreSQL &bull; Tailwind CSS &bull; Cloud Hosting
          </p>
        </div>
        <Link
          href="/contact"
          className="text-sm font-semibold text-amber-400 hover:text-amber-300 transition shrink-0"
        >
          Discuss Technical Requirements &rarr;
        </Link>
      </section>

      {/* Bottom CTA */}
      <section className="mt-16 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-neutral-900 via-neutral-900 to-amber-950/30 p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">
            Have a custom web app or business system in mind?
          </h2>
          <p className="mt-2 text-sm text-neutral-400 max-w-xl">
            Tell us about your current workflow and goals—our engineering team
            will recommend the right architecture and provide a clear estimate.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-6 py-3 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition shrink-0"
        >
          Schedule a Project Call &rarr;
        </Link>
      </section>
    </main>
  );
}