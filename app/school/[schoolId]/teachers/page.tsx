"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Teacher = {
  id: string;
  name: string;
  subjects: string[];
  code: number;
  unavailable?: string;
};

export default function TeachersPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [items, setItems] = useState<Teacher[]>([]);
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState<string>("");
  const [unavailable, setUnavailable] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadData() {
      try {
        const response = await fetch(`/api/teachers?schoolId=${schoolId}`);
        if (response.ok) {
          const data = await response.json();
          setItems(data);
        }
      } catch (error) {
        console.error("Failed to load teachers:", error);
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadData();
  }, [schoolId]);

  async function add() {
    if (!schoolId || !name.trim() || !subjects.trim()) return;

    const maxExisting = items.reduce(
      (m, t) => (t.code && t.code > m ? t.code : m),
      0
    );
    const code = maxExisting + 1;
    const subjectsArray = subjects
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z]{2,3}$/.test(s));

    if (subjectsArray.length === 0) {
      alert("Please enter valid subject codes (2-3 uppercase letters)");
      return;
    }

    try {
      const response = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          name: name.trim(),
          code,
          subjects: subjectsArray,
          unavailable: unavailable || undefined,
        }),
      });

      if (response.ok) {
        const newTeacher = await response.json();
        setItems([...items, newTeacher].sort((a, b) => a.code - b.code));
        setName("");
        setSubjects("");
        setUnavailable("");
      } else {
        alert("Failed to create teacher");
      }
    } catch (error) {
      console.error("Failed to create teacher:", error);
      alert("Failed to create teacher");
    }
  }

  async function remove(id: string) {
    if (!confirm("Are you sure you want to delete this teacher?")) return;

    try {
      const response = await fetch("/api/teachers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setItems(items.filter((i) => i.id !== id));
      } else {
        alert("Failed to delete teacher");
      }
    } catch (error) {
      console.error("Failed to delete teacher:", error);
      alert("Failed to delete teacher");
    }
  }

  if (!schoolId) {
    router.push("/schools");
    return null;
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Teachers</h1>
      <div className="mb-8 grid gap-3 sm:grid-cols-5">
        <Input
          placeholder="Teacher Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          placeholder="Subject codes (e.g., MAT, ENG)"
          value={subjects}
          onChange={(e) => setSubjects(e.target.value)}
        />
        <Input
          placeholder="Unavailable (optional)"
          value={unavailable}
          onChange={(e) => setUnavailable(e.target.value)}
        />
        <div className="sm:col-span-2">
          <Button onClick={add} disabled={!name || !subjects.trim()}>
            Add Teacher
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-2 text-left">Code</th>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Subjects</th>
              <th className="px-4 py-2 text-left">Unavailable</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-4 py-2">{t.code}</td>
                <td className="px-4 py-2">{t.name}</td>
                <td className="px-4 py-2">{t.subjects.join(", ")}</td>
                <td className="px-4 py-2">{t.unavailable || "-"}</td>
                <td className="px-4 py-2 text-right">
                  <Button variant="destructive" onClick={() => remove(t.id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-zinc-500" colSpan={5}>
                  No teachers yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
