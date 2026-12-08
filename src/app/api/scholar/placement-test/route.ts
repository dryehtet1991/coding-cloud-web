import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase environment variables are missing.");
  }
  return createClient(url, serviceKey);
}

type QuestionType =
  | "mcq"
  | "true_false"
  | "fill_blank"
  | "multi_select"
  | "matching"
  | "ordering";

interface PlacementQuestionRow {
  id: string;
  category: "Word" | "Excel" | "PowerPoint";
  question_type: QuestionType;
  prompt: string;
  options: Record<string, unknown>;
  correct_answer: unknown;
  points: number;
  sort_order: number;
}

function normalizeText(val: unknown): string {
  return String(val ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function gradeQuestion(q: PlacementQuestionRow, userAnswer: unknown): boolean {
  const expected = q.correct_answer;

  switch (q.question_type) {
    case "mcq":
    case "true_false": {
      return normalizeText(userAnswer) === normalizeText(expected);
    }

    case "fill_blank": {
      const cleanedUser = normalizeText(userAnswer).replace(/^=+/, "");
      if (Array.isArray(expected)) {
        return expected.some(
          (ans) => normalizeText(ans).replace(/^=+/, "") === cleanedUser
        );
      }
      return (
        normalizeText(expected).replace(/^=+/, "") === cleanedUser &&
        cleanedUser.length > 0
      );
    }

    case "multi_select": {
      if (!Array.isArray(userAnswer) || !Array.isArray(expected)) return false;
      const uSet = new Set(userAnswer.map((item) => normalizeText(item)));
      const eSet = new Set(expected.map((item) => normalizeText(item)));
      if (uSet.size !== eSet.size) return false;
      for (const item of eSet) {
        if (!uSet.has(item)) return false;
      }
      return true;
    }

    case "matching": {
      if (
        !userAnswer ||
        typeof userAnswer !== "object" ||
        !expected ||
        typeof expected !== "object"
      ) {
        return false;
      }
      const uObj = userAnswer as Record<string, unknown>;
      const eObj = expected as Record<string, unknown>;
      const keys = Object.keys(eObj);
      if (keys.length === 0) return false;
      return keys.every(
        (k) => normalizeText(uObj[k]) === normalizeText(eObj[k])
      );
    }

    case "ordering": {
      if (!Array.isArray(userAnswer) || !Array.isArray(expected)) return false;
      if (userAnswer.length !== expected.length || expected.length === 0) {
        return false;
      }
      return expected.every(
        (step, idx) => normalizeText(userAnswer[idx]) === normalizeText(step)
      );
    }

    default:
      return false;
  }
}

function computeSkillLevel(percentage: number): string {
  if (percentage >= 80) return "Exam-Ready / Scholarship Priority";
  if (percentage >= 55) return "Intermediate (Foundation Strong)";
  return "Beginner (Core Training Recommended)";
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("mos_placement_questions")
      .select(
        "id, category, question_type, prompt, options, points, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      questions: data || [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load placement questions.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();

    const applicantName = String(body.applicant_name || "").trim();
    const applicantPhone = String(body.applicant_phone || "").trim();
    const applicantEmail = String(body.applicant_email || "").trim();
    const selectedTrack = String(
      body.selected_track || "MOS Associate (Word/Excel/PowerPoint)"
    ).trim();
    const answers =
      body.answers && typeof body.answers === "object"
        ? (body.answers as Record<string, unknown>)
        : {};

    if (!applicantName || !applicantPhone) {
      return NextResponse.json(
        { error: "Applicant name and phone number are required." },
        { status: 400 }
      );
    }

    const { data: questions, error: qError } = await supabase
      .from("mos_placement_questions")
      .select(
        "id, category, question_type, prompt, options, correct_answer, points, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (qError) {
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }

    const qList = (questions || []) as PlacementQuestionRow[];
    let score = 0;
    let totalPoints = 0;

    const breakdown = qList.map((q) => {
      const pts = Number(q.points || 1);
      totalPoints += pts;
      const isCorrect = gradeQuestion(q, answers[q.id]);
      if (isCorrect) {
        score += pts;
      }
      return {
        question_id: q.id,
        category: q.category,
        question_type: q.question_type,
        earned: isCorrect ? pts : 0,
        points: pts,
        is_correct: isCorrect,
      };
    });

    const percentage =
      totalPoints > 0 ? Number(((score / totalPoints) * 100).toFixed(2)) : 0;
    const skillLevel = computeSkillLevel(percentage);

    const { data: saved, error: insertError } = await supabase
      .from("mos_placement_submissions")
      .insert([
        {
          applicant_name: applicantName,
          applicant_phone: applicantPhone,
          applicant_email: applicantEmail || null,
          selected_track: selectedTrack,
          answers,
          score,
          total_points: totalPoints,
          percentage,
          skill_level: skillLevel,
        },
      ])
      .select(
        "id, applicant_name, selected_track, score, total_points, percentage, skill_level, created_at"
      )
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      submission: saved,
      breakdown,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit placement test.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}