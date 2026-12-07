import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const COOKIE_NAME = "cc_sms_trial_token";
const MAX_TRIAL_STUDENTS = 25;

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase environment variables are missing.");
  }
  return createClient(url, serviceKey);
}

async function getOrCreateSession(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  existingToken?: string
) {
  if (existingToken) {
    const { data: existing } = await supabase
      .from("sms_trial_sessions")
      .select("id, session_token, school_name, expires_at")
      .eq("session_token", existingToken)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (existing) {
      return { session: existing, isNew: false };
    }
  }

  const newToken = crypto.randomBytes(24).toString("hex");
  const { data: created, error } = await supabase
    .from("sms_trial_sessions")
    .insert([{ session_token: newToken, school_name: "Demo Academy" }])
    .select("id, session_token, school_name, expires_at")
    .single();

  if (error || !created) {
    throw new Error(error?.message || "Failed to create trial session.");
  }

  const { error: seedError } = await supabase.rpc("seed_sms_trial_data", {
    p_session_id: created.id,
  });

  if (seedError) {
    throw new Error(seedError.message || "Failed to seed sample data.");
  }

  return { session: created, isNew: true };
}

async function fetchWorkspaceData(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  sessionId: string
) {
  const [
    classesRes,
    studentsRes,
    attendanceRes,
    invoicesRes,
    examMarksRes,
    timetableRes,
  ] = await Promise.all([
    supabase
      .from("sms_classes")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("created_at", { ascending: true }),
    supabase
      .from("sms_students")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("created_at", { ascending: true }),
    supabase
      .from("sms_attendance")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("attendance_date", { ascending: false }),
    supabase
      .from("sms_invoices")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("created_at", { ascending: false }),
    supabase
      .from("sms_exam_marks")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("created_at", { ascending: false }),
    supabase
      .from("sms_timetable")
      .select("*")
      .eq("trial_session_id", sessionId)
      .order("created_at", { ascending: true }),
  ]);

  return {
    classes: classesRes.data || [],
    students: studentsRes.data || [],
    attendance: attendanceRes.data || [],
    invoices: invoicesRes.data || [],
    examMarks: examMarksRes.data || [],
    timetable: timetableRes.data || [],
  };
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const tokenFromCookie = request.cookies.get(COOKIE_NAME)?.value;

    const { session, isNew } = await getOrCreateSession(
      supabase,
      tokenFromCookie
    );
    const workspace = await fetchWorkspaceData(supabase, session.id);

    const response = NextResponse.json({
      session,
      ...workspace,
      limits: { maxStudents: MAX_TRIAL_STUDENTS },
    });

    if (isNew) {
      response.cookies.set(COOKIE_NAME, session.session_token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load trial data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const tokenFromCookie = request.cookies.get(COOKIE_NAME)?.value;
    const { session } = await getOrCreateSession(supabase, tokenFromCookie);

    const body = await request.json();
    const action = String(body.action || "");

    if (action === "reset_demo") {
      await supabase
        .from("sms_exam_marks")
        .delete()
        .eq("trial_session_id", session.id);
      await supabase
        .from("sms_timetable")
        .delete()
        .eq("trial_session_id", session.id);
      await supabase
        .from("sms_attendance")
        .delete()
        .eq("trial_session_id", session.id);
      await supabase
        .from("sms_invoices")
        .delete()
        .eq("trial_session_id", session.id);
      await supabase
        .from("sms_students")
        .delete()
        .eq("trial_session_id", session.id);
      await supabase
        .from("sms_classes")
        .delete()
        .eq("trial_session_id", session.id);

      const { error: seedError } = await supabase.rpc("seed_sms_trial_data", {
        p_session_id: session.id,
      });
      if (seedError) {
        return NextResponse.json({ error: seedError.message }, { status: 500 });
      }
    } else if (action === "add_student") {
      const { count } = await supabase
        .from("sms_students")
        .select("*", { count: "exact", head: true })
        .eq("trial_session_id", session.id);

      if ((count || 0) >= MAX_TRIAL_STUDENTS) {
        return NextResponse.json(
          {
            error: `Trial limit reached (max ${MAX_TRIAL_STUDENTS} students in demo mode).`,
          },
          { status: 400 }
        );
      }

      const fullName = String(body.full_name || "").trim();
      const studentCode = String(body.student_code || "").trim();
      const classId = body.class_id ? String(body.class_id) : null;
      const gender = String(body.gender || "Male");
      const guardianPhone = String(body.guardian_phone || "").trim();

      if (!fullName || !studentCode) {
        return NextResponse.json(
          { error: "Student Code and Full Name are required." },
          { status: 400 }
        );
      }

      const { error: insertError } = await supabase
        .from("sms_students")
        .insert([
          {
            trial_session_id: session.id,
            class_id: classId,
            student_code: studentCode,
            full_name: fullName,
            gender,
            guardian_phone: guardianPhone || null,
            status: "Active",
          },
        ]);

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );
      }
    } else if (action === "set_attendance") {
      const studentId = String(body.student_id || "");
      const classId = body.class_id ? String(body.class_id) : null;
      const status = String(body.status || "Present");
      const attendanceDate =
        String(body.attendance_date || "") ||
        new Date().toISOString().slice(0, 10);

      if (!studentId) {
        return NextResponse.json(
          { error: "Student ID is required." },
          { status: 400 }
        );
      }

      const { error: upsertError } = await supabase
        .from("sms_attendance")
        .upsert(
          [
            {
              trial_session_id: session.id,
              student_id: studentId,
              class_id: classId,
              attendance_date: attendanceDate,
              status,
            },
          ],
          { onConflict: "student_id,attendance_date" }
        );

      if (upsertError) {
        return NextResponse.json(
          { error: upsertError.message },
          { status: 500 }
        );
      }
    } else if (action === "add_exam_mark") {
      const studentId = String(body.student_id || "");
      const classId = body.class_id ? String(body.class_id) : null;
      const examName = String(body.exam_name || "Term 1 Exam").trim();
      const subjectName = String(body.subject_name || "").trim();
      const score = Number(body.score ?? 0);
      const maxScore = Number(body.max_score ?? 100);

      if (!studentId || !subjectName) {
        return NextResponse.json(
          { error: "Student and Subject Name are required." },
          { status: 400 }
        );
      }

      const { error: markError } = await supabase.from("sms_exam_marks").upsert(
        [
          {
            trial_session_id: session.id,
            student_id: studentId,
            class_id: classId,
            exam_name: examName || "Term 1 Exam",
            subject_name: subjectName,
            score: Number.isFinite(score) ? score : 0,
            max_score: Number.isFinite(maxScore) && maxScore > 0 ? maxScore : 100,
          },
        ],
        { onConflict: "student_id,exam_name,subject_name" }
      );

      if (markError) {
        return NextResponse.json(
          { error: markError.message },
          { status: 500 }
        );
      }
    } else if (action === "add_timetable") {
      const classId = body.class_id ? String(body.class_id) : null;
      const dayOfWeek = String(body.day_of_week || "Monday").trim();
      const periodTime = String(body.period_time || "").trim();
      const subjectName = String(body.subject_name || "").trim();
      const teacherName = String(body.teacher_name || "").trim();
      const roomNo = String(body.room_no || "").trim();

      if (!periodTime || !subjectName) {
        return NextResponse.json(
          { error: "Period Time and Subject Name are required." },
          { status: 400 }
        );
      }

      const { error: ttError } = await supabase.from("sms_timetable").insert([
        {
          trial_session_id: session.id,
          class_id: classId,
          day_of_week: dayOfWeek || "Monday",
          period_time: periodTime,
          subject_name: subjectName,
          teacher_name: teacherName || null,
          room_no: roomNo || null,
        },
      ]);

      if (ttError) {
        return NextResponse.json({ error: ttError.message }, { status: 500 });
      }
    } else {
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    }

    const workspace = await fetchWorkspaceData(supabase, session.id);
    return NextResponse.json({
      success: true,
      session,
      ...workspace,
      limits: { maxStudents: MAX_TRIAL_STUDENTS },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update trial data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}