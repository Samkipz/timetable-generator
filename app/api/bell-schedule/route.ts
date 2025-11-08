import { NextRequest, NextResponse } from "next/server";
import {
  getBellScheduleByTimetable,
  updateBellSchedule,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const timetableId = request.nextUrl.searchParams.get("timetableId");
    if (!timetableId) {
      return NextResponse.json({ error: "timetableId is required" }, { status: 400 });
    }
    const bellSchedule = await getBellScheduleByTimetable(timetableId);
    return NextResponse.json(bellSchedule);
  } catch (error) {
    console.error("Error fetching bell schedule:", error);
    return NextResponse.json(
      { error: "Failed to fetch bell schedule" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { timetableId, bellSchedule } = await request.json();
    if (!timetableId || !bellSchedule) {
      return NextResponse.json(
        { error: "timetableId and bellSchedule are required" },
        { status: 400 }
      );
    }
    const success = await updateBellSchedule(timetableId, bellSchedule);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to update bell schedule" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating bell schedule:", error);
    return NextResponse.json(
      { error: "Failed to update bell schedule" },
      { status: 500 }
    );
  }
}

