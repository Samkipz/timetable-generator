"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type School = {
  id: string;
  name: string;
  createdAt: number;
};

export default function SchoolsPage() {
  const router = useRouter();
  const [schools, setSchools] = useState<School[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSchools();
  }, []);

  async function loadSchools() {
    try {
      const response = await fetch("/api/schools");
      if (response.ok) {
        const data = await response.json();
        setSchools(data);
      }
    } catch (error) {
      console.error("Failed to load schools:", error);
    } finally {
      setLoading(false);
    }
  }

  async function addSchool() {
    if (!name.trim()) return;

    try {
      const response = await fetch("/api/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (response.ok) {
        const newSchool = await response.json();
        setSchools([newSchool, ...schools]);
        setName("");
      } else {
        alert("Failed to create school");
      }
    } catch (error) {
      console.error("Failed to create school:", error);
      alert("Failed to create school");
    }
  }

  async function removeSchool(id: string) {
    if (!confirm("Are you sure? This will delete all related data.")) return;

    try {
      const response = await fetch("/api/schools", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setSchools(schools.filter((s) => s.id !== id));
      } else {
        alert("Failed to delete school");
      }
    } catch (error) {
      console.error("Failed to delete school:", error);
      alert("Failed to delete school");
    }
  }

  function selectSchool(schoolId: string) {
    router.push(`/school/${schoolId}/dashboard`);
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
      <h1 className="mb-6 text-2xl font-semibold">Manage Schools</h1>

      <div className="mb-8 grid gap-3 sm:grid-cols-4">
        <Input
          placeholder="School Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSchool()}
        />
        <Button onClick={addSchool} disabled={!name}>
          Add School
        </Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-2 text-left">School Name</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {schools.map((school) => (
              <tr key={school.id} className="border-t">
                <td className="px-4 py-2">{school.name}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => selectSchool(school.id)}
                    >
                      Select
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => removeSchool(school.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {schools.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-zinc-500" colSpan={2}>
                  No schools yet. Create your first school to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
