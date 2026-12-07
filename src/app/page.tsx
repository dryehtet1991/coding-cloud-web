import Link from "next/link";

export default function HomePage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-16 md:py-24">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-5">
          Empowering Learners &amp; Businesses
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          <span className="text-amber-400">Coding Cloud</span>{" "}
          <br className="hidden sm:block" />
          <span className="text-white">Best IT Solution</span>
        </h1>
        <p className="mt-6 text-base md:text-lg text-neutral-400 leading-relaxed">
          Your trusted partner for industry-ready IT &amp; programming training
          and reliable custom web applications &amp; enterprise software solutions.
        </p>
      </div>

      {/* Two Main Divisions: Training & IT Solution */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card 1: Training Division */}
        <div className="group rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 hover:border-amber-400/60 transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold text-lg mb-6">
              01
            </div>
            <h2 className="text-2xl font-bold text-white">
              IT &amp; Coding Training
            </h2>
            <p className="mt-3 text-neutral-400 text-sm leading-relaxed">
              Structured, hands-on courses designed to take learners from core
              computing fundamentals to real-world full-stack software development.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-neutral-300">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Programming Fundamentals &amp; Python
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Full-Stack Web Development (Next.js)
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Kids &amp; Youth Computing (Scratch &amp; ICT)
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-800">
            <Link
              href="/training"
              className="inline-flex items-center justify-center w-full py-3 px-5 rounded-xl bg-amber-400 text-neutral-950 font-semibold hover:bg-amber-300 transition"
            >
              Explore Courses &rarr;
            </Link>
          </div>
        </div>

        {/* Card 2: IT Solution Division */}
        <div className="group rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 hover:border-amber-400/60 transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold text-lg mb-6">
              02
            </div>
            <h2 className="text-2xl font-bold text-white">
              Enterprise IT Solutions
            </h2>
            <p className="mt-3 text-neutral-400 text-sm leading-relaxed">
              Scalable custom web applications, ERP systems, and business
              management software tailored to streamline your daily operations.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-neutral-300">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Custom Web &amp; Mobile Applications
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                School, Warehouse &amp; Business ERP Systems
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Corporate Websites &amp; Cloud Deployment
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row gap-3">
            <Link
              href="/sms-trial"
              className="inline-flex items-center justify-center flex-1 py-3 px-4 rounded-xl bg-amber-400 text-neutral-950 font-semibold hover:bg-amber-300 transition text-sm"
            >
              Try SMS Demo &rarr;
            </Link>
            <Link
              href="/solutions"
              className="inline-flex items-center justify-center flex-1 py-3 px-4 rounded-xl border border-amber-400/50 bg-amber-400/10 text-amber-300 font-semibold hover:bg-amber-400 hover:text-neutral-950 transition text-sm"
            >
              Explore Solutions &rarr;
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}