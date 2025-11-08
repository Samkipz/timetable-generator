import { NextRequest, NextResponse } from "next/server";
import {
  getTeachersBySchool,
  createTeacher,
  deleteTeacher as deleteTeacherDB,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const schoolId = request.nextUrl.searchParams.get("schoolId");
    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 });
    }
    const teachers = await getTeachersBySchool(schoolId);
    return NextResponse.json(teachers);
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return NextResponse.json(
      { error: "Failed to fetch teachers" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { schoolId, name, code, subjectIds, unavailable } = await request.json();
    if (!schoolId || !name || typeof code !== "number" || !Array.isArray(subjectIds)) {
      return NextResponse.json(
        { error: "schoolId, name, code, and subjectIds are required" },
        { status: 400 }
      );
    }
    const teacher = await createTeacher(schoolId, name, code, subjectIds, unavailable);
    if (!teacher) {
      return NextResponse.json(
        { error: "Failed to create teacher" },
        { status: 500 }
      );
    }
    return NextResponse.json(teacher);
  } catch (error) {
    console.error("Error creating teacher:", error);
    return NextResponse.json(
      { error: "Failed to create teacher" },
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
    const success = await deleteTeacherDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete teacher" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting teacher:", error);
    return NextResponse.json(
      { error: "Failed to delete teacher" },
      { status: 500 }
    );
  }
}

