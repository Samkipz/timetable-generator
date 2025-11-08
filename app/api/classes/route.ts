import { NextRequest, NextResponse } from "next/server";
import {
  getClassesBySchool,
  createClass,
  deleteClass as deleteClassDB,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const schoolId = request.nextUrl.searchParams.get("schoolId");
    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 });
    }
    const classes = await getClassesBySchool(schoolId);
    return NextResponse.json(classes);
  } catch (error) {
    console.error("Error fetching classes:", error);
    return NextResponse.json(
      { error: "Failed to fetch classes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { schoolId, name, stream, numStudents } = await request.json();
    if (!schoolId || !name) {
      return NextResponse.json(
        { error: "schoolId and name are required" },
        { status: 400 }
      );
    }
    const classItem = await createClass(schoolId, name, stream, numStudents);
    if (!classItem) {
      return NextResponse.json(
        { error: "Failed to create class" },
        { status: 500 }
      );
    }
    return NextResponse.json(classItem);
  } catch (error) {
    console.error("Error creating class:", error);
    return NextResponse.json(
      { error: "Failed to create class" },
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
    const success = await deleteClassDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete class" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting class:", error);
    return NextResponse.json(
      { error: "Failed to delete class" },
      { status: 500 }
    );
  }
}

