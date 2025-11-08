import { NextRequest, NextResponse } from "next/server";
import {
  getLessonRequirementsByTimetable,
  createLessonRequirement,
  updateLessonRequirement,
  deleteLessonRequirement as deleteRequirementDB,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const timetableId = request.nextUrl.searchParams.get("timetableId");
    if (!timetableId) {
      return NextResponse.json({ error: "timetableId is required" }, { status: 400 });
    }
    const requirements = await getLessonRequirementsByTimetable(timetableId);
    return NextResponse.json(requirements);
  } catch (error) {
    console.error("Error fetching lesson requirements:", error);
    return NextResponse.json(
      { error: "Failed to fetch lesson requirements" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      id,
      timetableId,
      classId,
      className,
      classStream,
      subjectIds,
      isGroupLesson,
      groupName,
      timesPerWeek,
      durationType,
      singlePeriods,
      doublePeriods,
      teacherIds,
      preferences,
    } = await request.json();

    if (
      !timetableId ||
      !classId ||
      !className ||
      !Array.isArray(subjectIds) ||
      subjectIds.length === 0 ||
      !timesPerWeek ||
      !durationType ||
      !Array.isArray(teacherIds) ||
      teacherIds.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "timetableId, classId, className, subjectIds, timesPerWeek, durationType, and teacherIds are required",
        },
        { status: 400 }
      );
    }

    // If id is provided, update existing requirement
    if (id) {
      const requirement = await updateLessonRequirement(
        id,
        classId,
        className,
        classStream,
        subjectIds,
        isGroupLesson || false,
        groupName,
        timesPerWeek,
        durationType,
        singlePeriods,
        doublePeriods,
        teacherIds,
        preferences || {}
      );

      if (!requirement) {
        return NextResponse.json(
          { error: "Failed to update lesson requirement" },
          { status: 500 }
        );
      }
      return NextResponse.json(requirement);
    }

    // Otherwise, create new requirement
    const requirement = await createLessonRequirement(
      timetableId,
      classId,
      className,
      classStream,
      subjectIds,
      isGroupLesson || false,
      groupName,
      timesPerWeek,
      durationType,
      singlePeriods,
      doublePeriods,
      teacherIds,
      preferences || {}
    );

    if (!requirement) {
      return NextResponse.json(
        { error: "Failed to create lesson requirement" },
        { status: 500 }
      );
    }
    return NextResponse.json(requirement);
  } catch (error) {
    console.error("Error saving lesson requirement:", error);
    return NextResponse.json(
      { error: "Failed to save lesson requirement" },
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
    const success = await deleteRequirementDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete lesson requirement" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting lesson requirement:", error);
    return NextResponse.json(
      { error: "Failed to delete lesson requirement" },
      { status: 500 }
    );
  }
}

