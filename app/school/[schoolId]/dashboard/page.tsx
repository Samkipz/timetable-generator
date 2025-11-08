"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type School = {
  id: string;
  name: string;
};

export default function DashboardPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [school, setSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadSchool() {
      try {
        const response = await fetch(`/api/schools/${schoolId}`);
        if (response.ok) {
          const data = await response.json();
          setSchool(data);
        } else {
          router.push("/schools");
        }
      } catch (error) {
        console.error("Failed to load school:", error);
        router.push("/schools");
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadSchool();
  }, [schoolId, router]);

  if (!schoolId) {
    router.push("/schools");
    return null;
  }

  if (loading || !school) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">School Timetable Generator</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {school.name}
          </p>
        </div>
        <Link href="/schools">
          <Button variant="secondary">Change School</Button>
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href={`/school/${schoolId}/timetables`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="text-lg font-medium">View Timetables</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Browse and manage all timetables
          </p>
        </Link>
        <Link
          href={`/school/${schoolId}/timetable/new`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="text-lg font-medium">Create New Timetable</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Start a new timetable setup
          </p>
        </Link>
        <Link
          href={`/school/${schoolId}/classes`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="text-lg font-medium">Manage Classes</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Add, edit, and delete classes
          </p>
        </Link>
        <Link
          href={`/school/${schoolId}/teachers`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="text-lg font-medium">Manage Teachers</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Maintain teachers and subjects
          </p>
        </Link>
        <Link
          href={`/school/${schoolId}/bell-schedule`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="text-lg font-medium">Bell Schedule</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Configure days, periods, and breaks
          </p>
        </Link>
        <Link
          href={`/school/${schoolId}/lessons`}
          className="rounded-md border p-6 transition-colors hover:bg-black/5 dark:hover:bg-white/5 sm:col-span-2"
        >
          <div className="text-lg font-medium">Add Lessons</div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Allocate lessons to classes and teachers
          </p>
        </Link>
      </div>
    </main>
  );
}
