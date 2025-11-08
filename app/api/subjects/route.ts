import { NextRequest, NextResponse } from "next/server";
import {
  getSubjectsBySchool,
  createSubject,
  deleteSubject as deleteSubjectDB,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const schoolId = request.nextUrl.searchParams.get("schoolId");
    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 });
    }
    const subjects = await getSubjectsBySchool(schoolId);
    return NextResponse.json(subjects);
  } catch (error) {
    console.error("Error fetching subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch subjects" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { schoolId, name, code } = await request.json();
    if (!schoolId || !name) {
      return NextResponse.json(
        { error: "schoolId and name are required" },
        { status: 400 }
      );
    }
    const subject = await createSubject(schoolId, name, code);
    if (!subject) {
      return NextResponse.json(
        { error: "Failed to create subject" },
        { status: 500 }
      );
    }
    return NextResponse.json(subject);
  } catch (error) {
    console.error("Error creating subject:", error);
    return NextResponse.json(
      { error: "Failed to create subject" },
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
    const success = await deleteSubjectDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete subject" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting subject:", error);
    return NextResponse.json(
      { error: "Failed to delete subject" },
      { status: 500 }
    );
  }
}

