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

export default function TimetablesPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [schoolName, setSchoolName] = useState<string>("");
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadTimetables() {
      try {
        const schoolResponse = await fetch(`/api/schools/${schoolId}`);
        if (schoolResponse.ok) {
          const school = await schoolResponse.json();
          setSchoolName(school.name);
        }

        const response = await fetch(`/api/timetables?schoolId=${schoolId}`);
        if (response.ok) {
          const data = await response.json();
          setTimetables(data);
        }
      } catch (error) {
        console.error("Failed to load timetables:", error);
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadTimetables();
  }, [schoolId]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this timetable?")) return;

    try {
      const response = await fetch("/api/timetables", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setTimetables((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete timetable:", error);
      alert("Failed to delete timetable");
    }
  }

  function formatDate(timestamp: number) {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  if (!schoolId) {
    router.push("/schools");
    return null;
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Timetables</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {schoolName}
          </p>
        </div>
        <div className="flex gap-3">
          <Link href={`/school/${schoolId}/dashboard`}>
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
          <Link href={`/school/${schoolId}/timetable/new`}>
            <Button>Create New Timetable</Button>
          </Link>
        </div>
      </div>

      {timetables.length === 0 ? (
        <div className="rounded-md border border-dashed p-12 text-center">
          <h2 className="mb-2 text-lg font-medium">No timetables yet</h2>
          <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
            Get started by creating your first timetable
          </p>
          <Link href={`/school/${schoolId}/timetable/new`}>
            <Button>Create New Timetable</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {timetables.map((timetable) => (
            <div
              key={timetable.id}
              className="group rounded-lg border bg-white p-6 transition-all hover:shadow-lg dark:bg-zinc-900"
            >
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{timetable.name}</h3>
                {timetable.term && (
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {timetable.term}
                  </p>
                )}
                <p className="mt-2 text-xs text-zinc-500">
                  Created {formatDate(timetable.createdAt)}
                </p>
              </div>

              <div className="mb-4 space-y-2 text-sm">
                {timetable.data.bellSchedule && (
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400">✓</span>
                    <span>Bell Schedule</span>
                  </div>
                )}
                {timetable.data.classes &&
                  timetable.data.classes.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">✓</span>
                      <span>
                        {timetable.data.classes.length} Class
                        {timetable.data.classes.length !== 1 ? "es" : ""}
                      </span>
                    </div>
                  )}
                {timetable.data.teachers &&
                  timetable.data.teachers.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">✓</span>
                      <span>
                        {timetable.data.teachers.length} Teacher
                        {timetable.data.teachers.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                {timetable.data.lessons &&
                  timetable.data.lessons.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">✓</span>
                      <span>
                        {timetable.data.lessons.length} Lesson
                        {timetable.data.lessons.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/school/${schoolId}/timetable/${timetable.id}`}
                  className="flex-1"
                >
                  <Button className="w-full" variant="secondary">
                    View
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(timetable.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
