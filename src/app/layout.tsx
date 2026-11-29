import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ChatWidget from "@/components/ChatWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Coding Cloud Best IT Solution",
  description:
    "Industry-ready IT & programming training and custom web & enterprise software solutions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-neutral-950 text-neutral-100 flex flex-col`}
      >
        {/* Black & Yellow Top Navbar */}
        <header className="border-b border-amber-500/20 bg-neutral-950/95 backdrop-blur sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt="Coding Cloud Best IT Solution Logo"
                className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400/70 group-hover:ring-amber-300 transition"
              />
              <div>
                <span className="block text-xl font-extrabold tracking-tight text-amber-400 group-hover:text-amber-300 transition">
                  Coding Cloud
                </span>
                <span className="block text-xs font-medium text-neutral-400">
                  Best IT Solution
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-300">
              <Link href="/training" className="hover:text-amber-400 transition">
                Training
              </Link>
              <Link href="/solutions" className="hover:text-amber-400 transition">
                IT Solutions
              </Link>
              <Link href="/about" className="hover:text-amber-400 transition">
                About Us
              </Link>
              <Link href="/scholar" className="hover:text-amber-400 transition">
                Scholar
              </Link>
              <Link
                href="/contact"
                className="px-4 py-2 rounded-lg bg-amber-400 text-neutral-950 font-semibold hover:bg-amber-300 transition"
              >
                Contact Us
              </Link>
            </nav>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1">{children}</div>

        {/* Wide Extensive Black & Yellow Footer */}
        <footer className="border-t border-amber-500/20 bg-neutral-950 text-neutral-400">
          <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="flex items-center gap-3 group w-fit">
                <img
                  src="/logo.png"
                  alt="Coding Cloud Best IT Solution Logo"
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400/70"
                />
                <div>
                  <span className="block text-lg font-extrabold tracking-tight text-amber-400">
                    Coding Cloud
                  </span>
                  <span className="block text-xs font-medium text-neutral-400">
                    Best IT Solution
                  </span>
                </div>
              </Link>
              <p className="text-sm leading-relaxed text-neutral-400 max-w-sm">
                Empowering aspiring developers and modern businesses with practical
                coding &amp; IT training alongside custom web and enterprise software
                solutions.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/25 text-xs font-medium text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Training &amp; IT Solutions Hub
              </div>
            </div>

            {/* Training Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Training Programs
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/training" className="hover:text-amber-400 transition">
                    All Courses &amp; Tracks
                  </Link>
                </li>
                <li>
                  <Link
                    href="/training/programming-python"
                    className="hover:text-amber-400 transition"
                  >
                    Programming &amp; Python
                  </Link>
                </li>
                <li>
                  <Link
                    href="/training/fullstack-web"
                    className="hover:text-amber-400 transition"
                  >
                    Full-Stack Web (Next.js)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/training/kids-youth-computing"
                    className="hover:text-amber-400 transition"
                  >
                    Kids &amp; Youth Computing
                  </Link>
                </li>
              </ul>
            </div>

            {/* IT Solutions Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                IT Solutions
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/solutions" className="hover:text-amber-400 transition">
                    All Software Solutions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/solutions/custom-web-apps"
                    className="hover:text-amber-400 transition"
                  >
                    Custom Web &amp; Mobile Apps
                  </Link>
                </li>
                <li>
                  <Link
                    href="/solutions/business-erp"
                    className="hover:text-amber-400 transition"
                  >
                    School, Warehouse &amp; ERP Systems
                  </Link>
                </li>
                <li>
                  <Link
                    href="/solutions/cloud-deployment"
                    className="hover:text-amber-400 transition"
                  >
                    Corporate Websites &amp; Hosting
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company & Contact */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Company
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="hover:text-amber-400 transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-amber-400 transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/scholar" className="hover:text-amber-400 transition">
                    Scholar
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-amber-400 transition">
                    Contact Us
                  </Link>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-amber-400 text-neutral-950 text-xs font-bold hover:bg-amber-300 transition"
                >
                  Start an Inquiry &rarr;
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="border-t border-neutral-800/90 bg-neutral-950">
            <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
              <p>
                &copy; 2026 Coding Cloud Best IT Solution. All rights reserved.
              </p>
              <div className="flex items-center gap-6">
                <Link href="/training" className="hover:text-amber-400 transition">
                  Training
                </Link>
                <Link href="/solutions" className="hover:text-amber-400 transition">
                  IT Solutions
                </Link>
                <Link href="/contact" className="hover:text-amber-400 transition">
                  Support
                </Link>
              </div>
            </div>
          </div>
        </footer>

        {/* Floating Quick-Reply Widget on Every Page */}
        <ChatWidget />
      </body>
    </html>
  );
}