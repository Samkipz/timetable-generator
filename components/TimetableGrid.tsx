"use client";

import { useState } from "react";
import { Button } from "./ui/button";

type TimeBlock = {
  id: string;
  type: "period" | "break";
  name: string;
  start: string;
  end: string;
};

type Lesson = {
  id: string;
  className: string;
  day: string;
  periodStart: number;
  periodEnd: number;
  subjectIds: string[];
  teacherIds: string[];
  roomId?: string;
};

type Props = {
  bellSchedule: {
    groups: Array<{
      id: string;
      label: string;
      days: string[];
      blocks: TimeBlock[];
    }>;
  };
  lessons: Lesson[];
  selectedClassId?: string;
  onCellClick: (day: string, period: number) => void;
  onLessonClick?: (lesson: Lesson) => void;
  subjects: Array<{ id: string; name: string; code?: string }>;
  teachers: Array<{ id: string; name: string; code: number }>;
};

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function TimetableGrid({
  bellSchedule,
  lessons,
  selectedClassId,
  onCellClick,
  onLessonClick,
  subjects,
  teachers,
}: Props) {
  // Get the first group's blocks (assuming single bell schedule for now)
  const blocks = bellSchedule.groups[0]?.blocks || [];
  const periods = blocks.filter((b) => b.type === "period");
  const selectedDays = bellSchedule.groups[0]?.days || DAYS.slice(0, 5);

  // Group lessons by day and period
  const lessonsByDayPeriod: Record<string, Record<number, Lesson[]>> = {};
  lessons.forEach((lesson) => {
    if (!lesson.day) return;
    if (!lessonsByDayPeriod[lesson.day]) {
      lessonsByDayPeriod[lesson.day] = {};
    }
    for (let p = lesson.periodStart; p <= lesson.periodEnd; p++) {
      if (!lessonsByDayPeriod[lesson.day][p]) {
        lessonsByDayPeriod[lesson.day][p] = [];
      }
      // Only add if not already added (for double periods)
      if (!lessonsByDayPeriod[lesson.day][p].find((l) => l.id === lesson.id)) {
        lessonsByDayPeriod[lesson.day][p].push(lesson);
      }
    }
  });

  function getSubjectNames(subjectIds: string[]): string {
    return subjectIds
      .map((id) => {
        const subject = subjects.find((s) => s.id === id);
        return subject ? (subject.code ? `${subject.code}` : subject.name) : "";
      })
      .filter(Boolean)
      .join("/");
  }

  function getTeacherNames(teacherIds: string[]): string {
    return teacherIds
      .map((id) => {
        const teacher = teachers.find((t) => t.id === id);
        return teacher ? teacher.code.toString() : "";
      })
      .filter(Boolean)
      .join("/");
  }

  function getLessonForCell(day: string, period: number): Lesson | null {
    const lessonsAtCell = lessonsByDayPeriod[day]?.[period] || [];
    // Return the first lesson (for double periods, they'll span multiple cells)
    return lessonsAtCell[0] || null;
  }

  function isDoublePeriodStart(day: string, period: number): boolean {
    const lesson = getLessonForCell(day, period);
    return lesson ? lesson.periodEnd > lesson.periodStart : false;
  }

  function getRowSpan(day: string, period: number): number {
    const lesson = getLessonForCell(day, period);
    if (!lesson) return 1;
    // Only return rowspan for the first period of a multi-period lesson
    if (lesson.periodStart === period) {
      return lesson.periodEnd - lesson.periodStart + 1;
    }
    return 0; // This cell is part of a merged cell above
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border p-2 bg-zinc-100 dark:bg-zinc-800 sticky left-0 z-10">
              Period
            </th>
            {selectedDays.map((day) => (
              <th
                key={day}
                className="border p-2 bg-zinc-100 dark:bg-zinc-800 min-w-[120px]"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((period, periodIdx) => {
            const periodNumber = periodIdx + 1;
            return (
              <tr key={period.id}>
                <td className="border p-2 bg-zinc-50 dark:bg-zinc-900 sticky left-0 z-10 text-xs">
                  <div className="font-medium">P{periodNumber}</div>
                  <div className="text-zinc-500">
                    {period.start}-{period.end}
                  </div>
                </td>
                {selectedDays.map((day) => {
                  const lesson = getLessonForCell(day, periodNumber);
                  const rowSpan = getRowSpan(day, periodNumber);
                  const isPartOfMerged =
                    lesson && lesson.periodStart !== periodNumber;

                  if (isPartOfMerged) {
                    return null; // Skip rendering, part of merged cell above
                  }

                  const hasLesson = !!lesson;
                  const isDouble = isDoublePeriodStart(day, periodNumber);

                  return (
                    <td
                      key={`${day}-${periodNumber}`}
                      rowSpan={rowSpan}
                      className={`border p-1 min-h-[60px] ${
                        hasLesson
                          ? "bg-blue-50 dark:bg-blue-900/20 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                      } ${isDouble ? "align-top" : ""}`}
                      onClick={() => {
                        if (hasLesson && onLessonClick) {
                          onLessonClick(lesson);
                        } else {
                          onCellClick(day, periodNumber);
                        }
                      }}
                    >
                      {hasLesson ? (
                        <div className="text-xs">
                          <div className="font-medium">
                            {getSubjectNames(lesson.subjectIds)}
                          </div>
                          <div className="text-zinc-600 dark:text-zinc-400">
                            {getTeacherNames(lesson.teacherIds)}
                          </div>
                          {lesson.roomId && (
                            <div className="text-zinc-500 text-[10px]">
                              {lesson.roomId}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-zinc-400 text-xs text-center py-2">
                          Click to add
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
