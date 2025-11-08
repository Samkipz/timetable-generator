import { NextRequest, NextResponse } from "next/server";
import {
  getLessonRequirementsByTimetable,
  getLessonsByTimetable,
  getBellScheduleByTimetable,
  createLesson,
} from "@/lib/db";
import { generateTimetable } from "@/lib/timetable-generator";

export async function POST(request: NextRequest) {
  try {
    const { timetableId, replaceExisting } = await request.json();

    if (!timetableId) {
      return NextResponse.json(
        { error: "timetableId is required" },
        { status: 400 }
      );
    }

    // Get requirements, existing lessons, and bell schedule
    const [requirements, existingLessons, bellSchedule] = await Promise.all([
      getLessonRequirementsByTimetable(timetableId),
      getLessonsByTimetable(timetableId),
      getBellScheduleByTimetable(timetableId),
    ]);

    if (requirements.length === 0) {
      return NextResponse.json(
        { error: "No lesson requirements found" },
        { status: 400 }
      );
    }

    if (!bellSchedule) {
      return NextResponse.json(
        { error: "Bell schedule not found" },
        { status: 400 }
      );
    }

    // Convert existing lessons to format expected by generator
    const existingLessonsFormatted = existingLessons
      .filter((l) => l.day && l.periodStart)
      .map((l) => ({
        day: l.day!,
        periodStart: l.periodStart!,
        periodEnd: l.periodEnd || l.periodStart!,
        teacherIds: l.teacherIds || [],
        classId: l.classId,
        roomId: l.roomId,
      }));

    // Convert requirements to the expected type format
    const formattedRequirements = requirements.map((req) => ({
      ...req,
      durationType: req.durationType as "single" | "double" | "mixed" | "custom",
    }));

    // Generate timetable
    const { lessons, conflicts } = generateTimetable(
      formattedRequirements,
      bellSchedule,
      replaceExisting ? [] : existingLessonsFormatted
    );

    // Save generated lessons
    const savedLessons = [];
    for (const lesson of lessons) {
      try {
        const saved = await createLesson(
          timetableId,
          lesson.classId,
          lesson.className,
          undefined, // classStream
          lesson.day,
          lesson.periodStart,
          lesson.periodEnd,
          lesson.subjectIds,
          lesson.teacherIds,
          lesson.roomId,
          lesson.lessonType,
          undefined, // notes
          undefined, // groupId
          lesson.requirementId
        );
        if (saved) {
          savedLessons.push(saved);
        }
      } catch (error) {
        console.error("Error saving lesson:", error);
      }
    }

    return NextResponse.json({
      success: true,
      lessons: savedLessons,
      conflicts,
      generated: lessons.length,
    });
  } catch (error) {
    console.error("Error generating timetable:", error);
    return NextResponse.json(
      { error: "Failed to generate timetable" },
      { status: 500 }
    );
  }
}

