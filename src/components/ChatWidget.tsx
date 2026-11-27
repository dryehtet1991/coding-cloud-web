"use client";

import { useState } from "react";
import Link from "next/link";

type QuickTopic = {
  question: string;
  answer: string;
  actionLabel?: string;
  actionHref?: string;
};

const quickTopics: QuickTopic[] = [
  {
    question: "MOS Scholarship ဘယ်လို လျှောက်ရမလဲ?",
    answer:
      "Contact စာမျက်နှာကို သွားပြီး 'Microsoft Office Official Certification Scholarship' ကို ရွေးချယ်ကာ အချက်အလက်များနဲ့ Passport Size ဓာတ်ပုံတင်ပြီး လျှောက်ထားနိုင်ပါတယ်။",
    actionLabel: "အခုပဲ လျှောက်ထားမယ်",
    actionHref: "/contact?subject=mos-scholarship",
  },
  {
    question: "Online နဲ့ In-Person ဘယ်လို တက်လို့ရလဲ?",
    answer:
      "Live Interactive Zoom (Online) အတန်းများအပြင် In-Person / Hybrid အတန်းများပါ ရှိပါတယ်။ သင်တန်းအလိုက် အချိန်ဇယားများကို Training စာမျက်နှာမှာ ကြည့်ရှုနိုင်ပါတယ်။",
    actionLabel: "သင်တန်းများ ကြည့်ရန်",
    actionHref: "/training",
  },
  {
    question: "သင်တန်းပြီးရင် Certificate ရပါသလား?",
    answer:
      "သင်တန်းပြီးဆုံးပြီး Capstone Project အောင်မြင်ပါက Coding Cloud မှ Course Completion Certificate ရရှိမှာဖြစ်ပြီး MOS Track အတွက် Microsoft Official Exam ဖြေဆိုနိုင်ပါတယ်။",
  },
  {
    question: "Website / ERP System အပ်ချင်ရင် ဘယ်လို ဆက်သွယ်ရမလဲ?",
    answer:
      "Contact စာမျက်နှာမှာ Enterprise IT Solutions ကို ရွေးချယ်ပြီး လုပ်ငန်းလိုအပ်ချက်များ ပေးပို့ဆွေးနွေးနိုင်ပါတယ်။",
    actionLabel: "Project ဆွေးနွေးရန်",
    actionHref: "/contact?solution=custom-web-app",
  },
];

export default function ChatWidget() {
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {chatOpen && (
        <div className="mb-3 w-80 sm:w-96 rounded-2xl border border-amber-400/40 bg-neutral-950 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-neutral-900 px-4 py-3 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <div>
                <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Coding Cloud Assistant
                </p>
                <p className="text-[11px] text-neutral-400">
                  သိလိုသော မေးခွန်းလေးများကို နှိပ်ကြည့်ပါ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="text-neutral-400 hover:text-white text-sm font-bold px-2 cursor-pointer"
              aria-label="Close assistant"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
            {/* Bot Answer Bubble */}
            <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-3.5 text-xs text-neutral-200 leading-relaxed">
              <p className="font-bold text-amber-400 mb-1.5">
                {quickTopics[selectedIndex].question}
              </p>
              <p>{quickTopics[selectedIndex].answer}</p>
              {quickTopics[selectedIndex].actionHref && (
                <Link
                  href={quickTopics[selectedIndex].actionHref!}
                  onClick={() => setChatOpen(false)}
                  className="inline-block mt-2.5 font-bold text-amber-400 hover:underline"
                >
                  {quickTopics[selectedIndex].actionLabel} &rarr;
                </Link>
              )}
            </div>

            {/* Quick Question Buttons */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Quick Topics
              </p>
              {quickTopics.map((item, idx) => (
                <button
                  key={item.question}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition cursor-pointer ${
                    selectedIndex === idx
                      ? "border-amber-400 bg-amber-400/15 text-amber-300 font-semibold"
                      : "border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700"
                  }`}
                >
                  {item.question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-amber-400 text-neutral-950 text-xs font-extrabold shadow-lg hover:bg-amber-300 transition cursor-pointer"
      >
        <span>{chatOpen ? "✕ Close" : "💬 Ask Coding Cloud"}</span>
      </button>
    </div>
  );
}