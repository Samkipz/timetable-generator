"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ClassItem = {
  id: string;
  name: string;
  stream?: string;
  numStudents?: number;
};

export default function ClassesPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [items, setItems] = useState<ClassItem[]>([]);
  const [name, setName] = useState("");
  const [stream, setStream] = useState("");
  const [numStudents, setNumStudents] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadData() {
      try {
        const response = await fetch(`/api/classes?schoolId=${schoolId}`);
        if (response.ok) {
          const data = await response.json();
          setItems(data);
        }
      } catch (error) {
        console.error("Failed to load classes:", error);
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadData();
  }, [schoolId]);

  async function addItem() {
    if (!schoolId || !name.trim()) return;

    try {
      const response = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          name: name.trim(),
          stream: stream || undefined,
          numStudents: numStudents ? Number(numStudents) : undefined,
        }),
      });

      if (response.ok) {
        const newItem = await response.json();
        setItems([newItem, ...items]);
        setName("");
        setStream("");
        setNumStudents("");
      } else {
        alert("Failed to create class");
      }
    } catch (error) {
      console.error("Failed to create class:", error);
      alert("Failed to create class");
    }
  }

  async function remove(id: string) {
    if (!confirm("Are you sure you want to delete this class?")) return;

    try {
      const response = await fetch("/api/classes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setItems(items.filter((it) => it.id !== id));
      } else {
        alert("Failed to delete class");
      }
    } catch (error) {
      console.error("Failed to delete class:", error);
      alert("Failed to delete class");
    }
  }

  if (!schoolId) {
    router.push("/schools");
    return null;
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Classes</h1>

      <div className="mb-8 grid gap-3 sm:grid-cols-4">
        <Input
          placeholder="Class Name (e.g., Form 1)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          placeholder="Stream (optional)"
          value={stream}
          onChange={(e) => setStream(e.target.value)}
        />
        <Input
          placeholder="Number of Students"
          value={numStudents}
          onChange={(e) => setNumStudents(e.target.value)}
        />
        <Button onClick={addItem} disabled={!name}>
          Add
        </Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-2 text-left">Class</th>
              <th className="px-4 py-2 text-left">Stream</th>
              <th className="px-4 py-2 text-left">Students</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-t">
                <td className="px-4 py-2">{it.name}</td>
                <td className="px-4 py-2">{it.stream || "-"}</td>
                <td className="px-4 py-2">{it.numStudents ?? "-"}</td>
                <td className="px-4 py-2 text-right">
                  <Button variant="destructive" onClick={() => remove(it.id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-zinc-500" colSpan={4}>
                  No classes yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
