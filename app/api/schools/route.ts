import { NextRequest, NextResponse } from "next/server";
import {
  getAllSchools,
  createSchool as createSchoolDB,
  deleteSchool as deleteSchoolDB,
} from "@/lib/db";

export async function GET() {
  try {
    const schools = await getAllSchools();
    return NextResponse.json(schools);
  } catch (error) {
    console.error("Error fetching schools:", error);
    return NextResponse.json(
      { error: "Failed to fetch schools" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();
    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const school = await createSchoolDB(name);
    if (!school) {
      return NextResponse.json(
        { error: "Failed to create school" },
        { status: 500 }
      );
    }
    return NextResponse.json(school);
  } catch (error) {
    console.error("Error creating school:", error);
    return NextResponse.json(
      { error: "Failed to create school" },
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
    const success = await deleteSchoolDB(id);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete school" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting school:", error);
    return NextResponse.json(
      { error: "Failed to delete school" },
      { status: 500 }
    );
  }
}

