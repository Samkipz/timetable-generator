"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Timetable = {
  id: string;
  schoolId: string;
  name: string;
  term?: string;
  createdAt: number;
  data: {
    bellSchedule?: any;
    classes?: any[];
    teachers?: any[];
    lessons?: any[];
  };
};

export default function TimetableDetailPage() {
  const params = useParams<{ schoolId: string; timetableId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const timetableId = params?.timetableId;
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTimetable() {
      try {
        const response = await fetch(`/api/timetables/${timetableId}`);
        if (response.ok) {
          const data = await response.json();
          setTimetable(data);
        } else if (response.status === 404) {
          setTimetable(null);
        }
      } catch (error) {
        console.error("Failed to load timetable:", error);
      } finally {
        setLoading(false);
      }
    }

    if (timetableId) {
      loadTimetable();
    }
  }, [timetableId]);

  if (!schoolId) {
    router.replace("/schools");
    return null;
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  if (!timetable) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p>Timetable not found</p>
        <Link href={`/school/${schoolId}/timetables`}>
          <Button>Back to Timetables</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{timetable.name}</h1>
          {timetable.term && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {timetable.term}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <Link href={`/school/${schoolId}/timetables`}>
            <Button variant="secondary">Back to Timetables</Button>
          </Link>
          <Link href={`/school/${schoolId}/dashboard`}>
            <Button variant="secondary">Dashboard</Button>
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        {timetable.data.bellSchedule && (
          <section className="rounded-md border p-6">
            <h2 className="mb-4 text-lg font-medium">Bell Schedule</h2>
            <pre className="overflow-auto text-xs">
              {JSON.stringify(timetable.data.bellSchedule, null, 2)}
            </pre>
          </section>
        )}

        {timetable.data.classes && (
          <section className="rounded-md border p-6">
            <h2 className="mb-4 text-lg font-medium">Classes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Stream</th>
                    <th className="px-4 py-2 text-left">Students</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable.data.classes.map((cls: any) => (
                    <tr key={cls.id} className="border-b">
                      <td className="px-4 py-2">{cls.name}</td>
                      <td className="px-4 py-2">{cls.stream || "-"}</td>
                      <td className="px-4 py-2">{cls.numStudents ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {timetable.data.teachers && (
          <section className="rounded-md border p-6">
            <h2 className="mb-4 text-lg font-medium">Teachers</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-2 text-left">Code</th>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Subjects</th>
                    <th className="px-4 py-2 text-left">Unavailable</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable.data.teachers.map((teacher: any) => (
                    <tr key={teacher.id} className="border-b">
                      <td className="px-4 py-2">{teacher.code ?? "-"}</td>
                      <td className="px-4 py-2">{teacher.name}</td>
                      <td className="px-4 py-2">
                        {Array.isArray(teacher.subjects)
                          ? teacher.subjects.join(", ")
                          : teacher.subjects}
                      </td>
                      <td className="px-4 py-2">
                        {teacher.unavailable || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {timetable.data.lessons && timetable.data.lessons.length > 0 && (
          <section className="rounded-md border p-6">
            <h2 className="mb-4 text-lg font-medium">Lessons</h2>
            <div className="space-y-4">
              {timetable.data.lessons.map((lesson: any) => (
                <div key={lesson.id} className="rounded-md border p-4">
                  <div className="mb-3 font-semibold">{lesson.className}</div>
                  {lesson.formats && lesson.formats.length > 0 && (
                    <div className="mb-2">
                      <div className="text-xs font-medium text-zinc-500">
                        Scheduling Formats:
                      </div>
                      <div className="mt-1 space-y-1">
                        {lesson.formats.map((format: any, idx: number) => (
                          <div
                            key={idx}
                            className="text-sm text-zinc-700 dark:text-zinc-300"
                          >
                            {format.timesPerWeek}x per week •{" "}
                            {format.duration === "single"
                              ? "Single Period"
                              : "Double Period"}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {lesson.split &&
                    lesson.groups &&
                    lesson.groups.length > 0 && (
                      <div className="mt-3 border-t pt-3">
                        <div className="text-xs font-medium text-zinc-500">
                          Groups:
                        </div>
                        <div className="mt-1 space-y-2">
                          {lesson.groups.map((group: any) => (
                            <div
                              key={group.id}
                              className="rounded bg-zinc-50 p-2 text-sm dark:bg-zinc-800"
                            >
                              <div className="font-medium">{group.name}</div>
                              {group.teacherId &&
                                Array.isArray(timetable.data.teachers) &&
                                (() => {
                                  const teacher = timetable.data.teachers.find(
                                    (t: any) => t.id === group.teacherId
                                  );
                                  if (!teacher) return null;
                                  return (
                                    <div className="text-zinc-600 dark:text-zinc-400">
                                      Teacher:{" "}
                                      {teacher.code ? `${teacher.code} - ` : ""}
                                      {teacher.name}
                                    </div>
                                  );
                                })()}
                              {group.subjects && group.subjects.length > 0 && (
                                <div className="text-zinc-600 dark:text-zinc-400">
                                  Subjects: {group.subjects.join(", ")}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-md border p-6">
          <h2 className="mb-4 text-lg font-medium">Raw Data</h2>
          <pre className="overflow-auto text-xs">
            {JSON.stringify(timetable, null, 2)}
          </pre>
        </section>
      </div>
    </main>
  );
}
