"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function TimetableRedirectPage() {
  const params = useParams<{ id?: string }>();
  const router = useRouter();

  useEffect(() => {
    async function redirect() {
      const id = params?.id;
      if (!id) return;

      try {
        const response = await fetch(`/api/timetables/${id}`);
        if (response.ok) {
          const data = await response.json();
          router.replace(`/school/${data.schoolId}/timetable/${id}`);
        } else {
          router.replace("/schools");
        }
      } catch (error) {
        console.error("Failed to load timetable:", error);
        router.replace("/schools");
      }
    }

    redirect();
  }, [params?.id, router]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p>Redirecting to timetable…</p>
    </main>
  );
}
