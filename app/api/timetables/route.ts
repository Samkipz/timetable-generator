import { NextRequest, NextResponse } from "next/server";
import {
  getTimetablesBySchool,
  createTimetable as createTimetableDB,
  updateTimetableData,
  getTimetableById,
  deleteTimetable as deleteTimetableDB,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const schoolId = request.nextUrl.searchParams.get("schoolId");
    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 });
    }
    const timetables = await getTimetablesBySchool(schoolId);
    return NextResponse.json(timetables);
  } catch (error) {
    console.error("Error fetching timetables:", error);
    return NextResponse.json(
      { error: "Failed to fetch timetables" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { schoolId, name, term } = await request.json();
    if (!schoolId || !name) {
      return NextResponse.json(
        { error: "schoolId and name are required" },
        { status: 400 }
      );
    }
    const timetable = await createTimetableDB(schoolId, name, term);
    if (!timetable) {
      return NextResponse.json(
        { error: "Failed to create timetable" },
        { status: 500 }
      );
    }
    return NextResponse.json(timetable);
  } catch (error) {
    console.error("Error creating timetable:", error);
    return NextResponse.json(
      { error: "Failed to create timetable" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, data } = await request.json();
    if (!id || !data) {
      return NextResponse.json(
        { error: "id and data are required" },
        { status: 400 }
      );
    }
    const success = await updateTimetableData(id, data);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to update timetable" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating timetable:", error);
    return NextResponse.json(
      { error: "Failed to update timetable" },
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
    const success = await deleteTimetableDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete timetable" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting timetable:", error);
    return NextResponse.json(
      { error: "Failed to delete timetable" },
      { status: 500 }
    );
  }
}

