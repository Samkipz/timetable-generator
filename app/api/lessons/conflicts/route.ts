import { NextRequest, NextResponse } from "next/server";
import { checkLessonConflicts } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const timetableId = request.nextUrl.searchParams.get("timetableId");
    const day = request.nextUrl.searchParams.get("day");
    const periodStart = request.nextUrl.searchParams.get("periodStart");
    const periodEnd = request.nextUrl.searchParams.get("periodEnd");
    const excludeLessonId = request.nextUrl.searchParams.get("excludeLessonId");

    if (!timetableId || !day || !periodStart || !periodEnd) {
      return NextResponse.json(
        {
          error:
            "timetableId, day, periodStart, and periodEnd are required",
        },
        { status: 400 }
      );
    }

    const conflicts = await checkLessonConflicts(
      timetableId,
      day,
      parseInt(periodStart),
      parseInt(periodEnd),
      excludeLessonId || undefined
    );

    return NextResponse.json({ conflicts });
  } catch (error) {
    console.error("Error checking conflicts:", error);
    return NextResponse.json(
      { error: "Failed to check conflicts" },
      { status: 500 }
    );
  }
}

