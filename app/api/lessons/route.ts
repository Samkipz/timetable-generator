import { NextRequest, NextResponse } from "next/server";
import {
  getLessonsByTimetable,
  createLesson,
  deleteLesson as deleteLessonDB,
  checkLessonConflicts,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const timetableId = request.nextUrl.searchParams.get("timetableId");
    if (!timetableId) {
      return NextResponse.json({ error: "timetableId is required" }, { status: 400 });
    }
    const lessons = await getLessonsByTimetable(timetableId);
    return NextResponse.json(lessons);
  } catch (error) {
    console.error("Error fetching lessons:", error);
    return NextResponse.json(
      { error: "Failed to fetch lessons" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      timetableId,
      classId,
      className,
      classStream,
      day,
      periodStart,
      periodEnd,
      subjectIds,
      teacherIds,
      roomId,
      lessonType,
      notes,
      groupId,
      // Legacy fields (for backward compatibility)
      formats,
      split,
      groups,
    } = await request.json();

    // New structure validation
    if (
      timetableId &&
      classId &&
      className &&
      day &&
      periodStart !== undefined &&
      periodEnd !== undefined &&
      Array.isArray(subjectIds) &&
      Array.isArray(teacherIds)
    ) {
      // Check for conflicts
      const conflicts = await checkLessonConflicts(
        timetableId,
        day,
        periodStart,
        periodEnd
      );

      if (conflicts.length > 0) {
        return NextResponse.json(
          {
            error: "Conflicts detected",
            conflicts,
          },
          { status: 409 }
        );
      }

      const lesson = await createLesson(
        timetableId,
        classId,
        className,
        classStream,
        day,
        periodStart,
        periodEnd,
        subjectIds,
        teacherIds,
        roomId,
        lessonType,
        notes,
        groupId
      );

      if (!lesson) {
        return NextResponse.json(
          { error: "Failed to create lesson" },
          { status: 500 }
        );
      }
      return NextResponse.json(lesson);
    }

    // Legacy structure (backward compatibility)
    if (timetableId && classId && className && Array.isArray(formats)) {
      // Convert legacy format to new format if possible
      // For now, return error suggesting migration
      return NextResponse.json(
        {
          error:
            "Legacy lesson format is deprecated. Please use the new format with day, periodStart, periodEnd, subjectIds, and teacherIds.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error:
          "timetableId, classId, className, day, periodStart, periodEnd, subjectIds, and teacherIds are required",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error creating lesson:", error);
    return NextResponse.json(
      { error: "Failed to create lesson" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }
    const success = await deleteLessonDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete lesson" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting lesson:", error);
    return NextResponse.json(
      { error: "Failed to delete lesson" },
      { status: 500 }
    );
  }
}

