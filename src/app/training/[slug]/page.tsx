import Link from "next/link";
import { notFound } from "next/navigation";

type ModuleItem = {
  week: string;
  title: string;
  topics: string[];
};

type CourseDetail = {
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  duration: string;
  level: string;
  schedule: string;
  mode: string;
  tools: string[];
  outcomes: string[];
  modules: ModuleItem[];
};

const coursesData: Record<string, CourseDetail> = {
  "programming-python": {
    slug: "programming-python",
    badge: "Foundation Track",
    title: "Programming Fundamentals & Python",
    subtitle:
      "Build rock-solid logical thinking, problem-solving skills, and clean Python programming habits from scratch.",
    duration: "8 Weeks (24 Hours)",
    level: "Beginner Friendly",
    schedule: "Weekend / Weekday Evening Batches",
    mode: "Online (Live Zoom) & In-Person",
    tools: ["Python 3", "VS Code", "Git & GitHub", "Terminal / CLI"],
    outcomes: [
      "Write clean, modular Python scripts using functions, loops, and data structures",
      "Solve algorithmic coding challenges with structured problem-solving steps",
      "Read, process, and automate CSV/JSON files and everyday office tasks",
      "Build a complete command-line capstone project hosted on GitHub",
    ],
    modules: [
      {
        week: "Module 01",
        title: "Computational Thinking & Python Setup",
        topics: [
          "How programs execute, variables, data types, and operators",
          "Setting up VS Code, Python environment, and Git basics",
          "Input/output formatting and basic debugging techniques",
        ],
      },
      {
        week: "Module 02",
        title: "Control Flow & Logical Problem Solving",
        topics: [
          "Conditional statements (if/elif/else) and boolean logic",
          "For loops, while loops, and iteration patterns",
          "Hands-on logic exercises and mini-calculators",
        ],
      },
      {
        week: "Module 03",
        title: "Data Structures & Functions",
        topics: [
          "Lists, tuples, dictionaries, and sets in practical use cases",
          "Writing reusable functions, parameters, and return values",
          "Error handling with try/except blocks",
        ],
      },
      {
        week: "Module 04",
        title: "File Automation & Final Capstone Project",
        topics: [
          "Working with text, CSV, and JSON data files",
          "Intro to Object-Oriented Programming (Classes & Objects)",
          "Final Project: Automated Student/Inventory Record Manager",
        ],
      },
    ],
  },

  "fullstack-web": {
    slug: "fullstack-web",
    badge: "Career Track",
    title: "Full-Stack Web Development (Next.js)",
    subtitle:
      "Design, build, and deploy modern, responsive, production-grade web applications using React, TypeScript, Next.js, and PostgreSQL.",
    duration: "12 Weeks (48 Hours)",
    level: "Intermediate",
    schedule: "Sat & Sun (3 Hours / Session)",
    mode: "Online (Live Zoom) & In-Person",
    tools: [
      "HTML5 / Tailwind CSS",
      "TypeScript",
      "React & Next.js",
      "PostgreSQL / Prisma",
      "Vercel",
    ],
    outcomes: [
      "Build responsive, high-performance user interfaces with Tailwind CSS and React",
      "Develop full-stack Next.js App Router applications with Server Actions and API Routes",
      "Design relational databases, handle user authentication, and process forms securely",
      "Deploy live production web applications on Vercel with custom domains",
    ],
    modules: [
      {
        week: "Module 01",
        title: "Modern Frontend Foundations & Tailwind CSS",
        topics: [
          "Semantic HTML5, Flexbox, CSS Grid, and responsive design principles",
          "Rapid UI engineering with Tailwind CSS",
          "Modern JavaScript (ES6+) and TypeScript fundamentals",
        ],
      },
      {
        week: "Module 02",
        title: "React & Next.js App Router Architecture",
        topics: [
          "Component-driven architecture, props, state, and hooks",
          "File-based routing, layouts, Server vs. Client Components",
          "Data fetching, dynamic routes, and SEO metadata",
        ],
      },
      {
        week: "Module 03",
        title: "Backend APIs, Databases & Authentication",
        topics: [
          "Building RESTful Route Handlers and form validation",
          "Connecting PostgreSQL (Supabase/Neon) with Prisma ORM",
          "Role-based authentication and file/email integrations",
        ],
      },
      {
        week: "Module 04",
        title: "Production Deployment & Capstone Web App",
        topics: [
          "Git workflow, environment variables, and build optimization",
          "Deploying to Vercel and configuring live domains",
          "Capstone Project: Full-Stack Booking or Business Portal",
        ],
      },
    ],
  },

  "kids-youth-computing": {
    slug: "kids-youth-computing",
    badge: "Young Innovators",
    title: "Kids & Youth Computing (Scratch & ICT)",
    subtitle:
      "A fun, interactive introduction to coding logic, animation, game design, and safe digital literacy for young learners.",
    duration: "6 Weeks / Term (12 Hours)",
    level: "Ages 8 – 15 (No Prior Experience)",
    schedule: "Weekend Morning Batches",
    mode: "Online (Live Interactive) & In-Person",
    tools: ["Scratch 3.0", "Digital Literacy Tools", "Intro to Web/Logic"],
    outcomes: [
      "Understand core coding concepts (sequences, loops, events, variables) visually",
      "Create interactive stories, animations, and playable 2D games in Scratch",
      "Practice safe internet habits, typing skills, and basic presentation skills",
      "Present a self-built creative game project on Demo Day",
    ],
    modules: [
      {
        week: "Module 01",
        title: "Digital Foundations & Scratch Interface",
        topics: [
          "Computer basics, file organization, and safe online habits",
          "Sprites, backdrops, coordinates, and motion blocks",
          "Creating your first animated story scene",
        ],
      },
      {
        week: "Module 02",
        title: "Loops, Events & Interactive Controls",
        topics: [
          "Keyboard/mouse event triggers and sound effects",
          "Using repeat and forever loops for smooth movement",
          "Mini-Project: Interactive Maze Explorer",
        ],
      },
      {
        week: "Module 03",
        title: "Variables, Scoring & Game Logic",
        topics: [
          "Conditional sensing (if touching, edge detection)",
          "Tracking scores, timers, and lives with variables",
          "Cloning sprites for obstacles and collectibles",
        ],
      },
      {
        week: "Module 04",
        title: "Game Design Capstone & Showcase",
        topics: [
          "Designing levels, start screens, and game-over states",
          "Testing and fixing bugs like a real game developer",
          "Student Showcase Presentation for Parents",
        ],
      },
    ],
  },

  "databases-office-analytics": {
    slug: "databases-office-analytics",
    badge: "Productivity & Data",
    title: "Spreadsheets, Data Modeling & Databases",
    subtitle:
      "Master business spreadsheet formulas, interactive dashboards, relational database design, and SQL querying for modern workplaces.",
    duration: "6 Weeks (18 Hours)",
    level: "Beginner to Intermediate",
    schedule: "Weekday Evening / Weekend Batches",
    mode: "Online (Live Zoom) & In-Person",
    tools: ["Microsoft Excel", "Google Sheets", "PostgreSQL / SQL", "DB Design"],
    outcomes: [
      "Automate complex business calculations using XLOOKUP, INDEX-MATCH, and nested formulas",
      "Build clean Pivot Tables, charts, and executive KPI dashboards",
      "Design normalized relational database schemas (ERD) without data redundancy",
      "Write confident SQL queries (SELECT, JOIN, GROUP BY) to extract business insights",
    ],
    modules: [
      {
        week: "Module 01",
        title: "Advanced Spreadsheet Formulas & Data Cleaning",
        topics: [
          "Text, date, and logical functions (IF, IFS, SUMIFS, COUNTIFS)",
          "Modern lookup formulas (XLOOKUP, INDEX & MATCH)",
          "Data validation, conditional formatting, and error auditing",
        ],
      },
      {
        week: "Module 02",
        title: "Pivot Tables & Management Dashboards",
        topics: [
          "Summarizing large sales and inventory datasets with Pivot Tables",
          "Slicers, timelines, and dynamic chart visualizations",
          "Mini-Project: Monthly Sales & Expense Tracking Dashboard",
        ],
      },
      {
        week: "Module 03",
        title: "Relational Database Design & Data Modeling",
        topics: [
          "Tables, Primary Keys, Foreign Keys, and relationships (1:1, 1:N, M:N)",
          "Normalization rules to keep business records clean and scalable",
          "Drawing Entity-Relationship Diagrams (ERD) for real systems",
        ],
      },
      {
        week: "Module 04",
        title: "Practical SQL Querying & Capstone",
        topics: [
          "Writing SQL queries: SELECT, WHERE, ORDER BY, and aggregations",
          "Combining multi-table data using INNER and LEFT JOINs",
          "Capstone: Designing & Querying a School/Retail Database",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(coursesData).map((slug) => ({
    slug,
  }));
}

export default async function CourseSyllabusPage({
  params,
}: {
  params: Promise<{ slug: string }> | { slug: string };
}) {
  const resolvedParams = await params;
  const course = coursesData[resolvedParams.slug];

  if (!course) {
    notFound();
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-16 md:py-20">
      {/* Breadcrumb */}
      <div className="mb-8">
        <Link
          href="/training"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-amber-400 transition"
        >
          &larr; Back to All Training Programs
        </Link>
      </div>

      {/* Hero Header */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-8 md:p-10">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/30 mb-4">
          {course.badge}
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
          {course.title}
        </h1>
        <p className="mt-4 text-base text-neutral-300 max-w-3xl leading-relaxed">
          {course.subtitle}
        </p>

        {/* Key Metadata Bar */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-neutral-800">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Duration
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {course.duration}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Skill Level
            </p>
            <p className="mt-1 text-sm font-bold text-white">{course.level}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Schedule
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {course.schedule}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Learning Mode
            </p>
            <p className="mt-1 text-sm font-bold text-amber-400">
              {course.mode}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left 8 Cols: Module-by-Module Syllabus */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Course Curriculum
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              Detailed Syllabus Breakdown
            </h2>
          </div>

          <div className="space-y-5">
            {course.modules.map((mod) => (
              <div
                key={mod.week}
                className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 hover:border-amber-400/40 transition"
              >
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-400 text-neutral-950">
                    {mod.week}
                  </span>
                  <h3 className="text-lg font-bold text-white">{mod.title}</h3>
                </div>
                <ul className="space-y-2 text-sm text-neutral-300 mt-3">
                  {mod.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Right 4 Cols: Outcomes, Tools & Enrollment Card */}
        <div className="lg:col-span-4 space-y-6">
          {/* Enroll CTA Card */}
          <div className="rounded-2xl border border-amber-400/40 bg-neutral-900 p-6 space-y-5">
            <h3 className="text-lg font-bold text-white">
              Ready to Join This Course?
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Reserve your seat for the upcoming intake or ask our academic
              team about class timings and prerequisites.
            </p>
            <Link
              href={`/contact?course=${course.slug}`}
              className="block w-full text-center py-3.5 px-5 rounded-xl bg-amber-400 text-neutral-950 text-sm font-bold hover:bg-amber-300 transition"
            >
              Enroll in This Course &rarr;
            </Link>
            <Link
              href="/contact?subject=mos-scholarship"
              className="block w-full text-center py-2.5 px-4 rounded-xl border border-neutral-700 text-xs font-semibold text-neutral-300 hover:border-amber-400 hover:text-amber-400 transition"
            >
              Or Apply for MOS Scholarship
            </Link>
          </div>

          {/* Learning Outcomes */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-4">
              What You Will Achieve
            </h3>
            <ul className="space-y-3 text-xs text-neutral-300 leading-relaxed">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold">&#10003;</span>
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools & Technologies */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-3">
              Tools &amp; Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {course.tools.map((tool) => (
                <span
                  key={tool}
                  className="px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-950 text-xs font-medium text-neutral-200"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}