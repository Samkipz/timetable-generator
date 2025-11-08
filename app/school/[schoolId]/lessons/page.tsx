"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type ClassItem = { id: string; name: string; stream?: string };
type Teacher = { id: string; name: string; subjects: string[]; code?: number };

type Format = { timesPerWeek: number; duration: "single" | "double" };
type Group = {
  id: string;
  name: string;
  teacherId?: string;
  subjects: string[];
};

export default function LessonsPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [formats, setFormats] = useState<Format[]>([
    { timesPerWeek: 1, duration: "single" },
  ]);
  const [split, setSplit] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [timetableId, setTimetableId] = useState<string | null>(null);
  const [timetables, setTimetables] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadData() {
      try {
        const [classesResponse, teachersResponse, timetablesResponse] =
          await Promise.all([
            fetch(`/api/classes?schoolId=${schoolId}`),
            fetch(`/api/teachers?schoolId=${schoolId}`),
            fetch(`/api/timetables?schoolId=${schoolId}`),
          ]);

        if (classesResponse.ok) {
          const classesData = await classesResponse.json();
          setClasses(classesData);
        }

        if (teachersResponse.ok) {
          const teachersData = await teachersResponse.json();
          setTeachers(teachersData);
        }

        if (timetablesResponse.ok) {
          const timetablesData = await timetablesResponse.json();
          setTimetables(timetablesData);
          if (timetablesData.length > 0) {
            setTimetableId(timetablesData[0].id);
          }
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadData();
  }, [schoolId]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId),
    [classes, selectedClassId]
  );

  function addFormat() {
    setFormats((prev) => [...prev, { timesPerWeek: 1, duration: "single" }]);
  }

  function updateFormat(
    idx: number,
    key: keyof Format,
    value: number | "single" | "double"
  ) {
    setFormats((prev) =>
      prev.map((f, i) => (i === idx ? ({ ...f, [key]: value } as Format) : f))
    );
  }

  function removeFormat(idx: number) {
    setFormats((prev) => prev.filter((_, i) => i !== idx));
  }

  function addGroup() {
    setGroups((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "Group", subjects: [] },
    ]);
  }

  function updateGroup(id: string, key: keyof Group, value: any) {
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, [key]: value } : g))
    );
  }

  function removeGroup(id: string) {
    setGroups((prev) => prev.filter((g) => g.id !== id));
  }

  async function saveLesson() {
    if (!timetableId || !selectedClass) return;

    const className = selectedClass.stream
      ? `${selectedClass.name} (${selectedClass.stream})`
      : selectedClass.name;

    try {
      const response = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timetableId,
          classId: selectedClassId,
          className,
          classStream: selectedClass.stream,
          formats,
          split,
          groups,
        }),
      });

      if (response.ok) {
        alert("Lesson added successfully");
        setSelectedClassId("");
        setFormats([{ timesPerWeek: 1, duration: "single" }]);
        setSplit(false);
        setGroups([]);
      } else {
        alert("Failed to add lesson");
      }
    } catch (error) {
      console.error("Failed to add lesson:", error);
      alert("Failed to add lesson");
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

  if (timetables.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="mb-6 text-2xl font-semibold">Add Lessons</h1>
        <p className="mb-4">
          No timetables found. Please create a timetable first.
        </p>
        <Button
          onClick={() => router.push(`/school/${schoolId}/timetable/new`)}
        >
          Create Timetable
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Add Lessons</h1>
        {timetables.length > 1 && (
          <select
            value={timetableId || ""}
            onChange={(e) => setTimetableId(e.target.value)}
            className="rounded border px-3 py-2"
          >
            {timetables.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Class</label>
          <Select
            value={selectedClassId}
            onValueChange={setSelectedClassId}
            options={[
              { value: "", label: "Select..." },
              ...classes.map((c) => {
                const label = c.stream ? `${c.name} (${c.stream})` : c.name;
                return { value: c.id, label };
              }),
            ]}
          />
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-2 text-lg font-medium">Scheduling Formats</h2>
        <div className="space-y-3">
          {formats.map((f, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-end gap-3 rounded-md border p-3"
            >
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Times per Week
                </label>
                <Input
                  type="number"
                  value={f.timesPerWeek}
                  onChange={(e) =>
                    updateFormat(idx, "timesPerWeek", Number(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Duration
                </label>
                <Select
                  value={f.duration}
                  onValueChange={(v) => updateFormat(idx, "duration", v as any)}
                  options={[
                    { value: "single", label: "Single Period" },
                    { value: "double", label: "Double Period" },
                  ]}
                />
              </div>
              <div className="ml-auto">
                <Button variant="destructive" onClick={() => removeFormat(idx)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <Button onClick={addFormat}>Add Format</Button>
        </div>
      </section>

      <section className="mb-8">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={split}
            onChange={(e) => setSplit(e.target.checked)}
          />
          Split Classes into Groups
        </label>
        {split && (
          <div className="mt-4 space-y-3">
            {groups.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-end gap-3 rounded-md border p-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Group Name
                  </label>
                  <Input
                    value={g.name}
                    onChange={(e) => updateGroup(g.id, "name", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Teacher
                  </label>
                  <Select
                    value={g.teacherId || ""}
                    onValueChange={(v) => updateGroup(g.id, "teacherId", v)}
                    options={[
                      { value: "", label: "Select..." },
                      ...teachers.map((t) => ({
                        value: t.id,
                        label: `${
                          typeof t.code === "number" ? `${t.code} - ` : ""
                        }${t.name}`,
                      })),
                    ]}
                  />
                </div>
                <div className="min-w-[280px]">
                  <label className="mb-1 block text-xs font-medium">
                    Subject codes (comma-separated, e.g., MAT, ENG)
                  </label>
                  <Input
                    value={g.subjects.join(", ")}
                    onChange={(e) =>
                      updateGroup(
                        g.id,
                        "subjects",
                        e.target.value
                          .split(",")
                          .map((s) => s.trim().toUpperCase())
                          .filter((s) => /^[A-Z]{2,3}$/.test(s))
                      )
                    }
                  />
                </div>
                <div className="ml-auto">
                  <Button
                    variant="destructive"
                    onClick={() => removeGroup(g.id)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
            <Button onClick={addGroup}>Add Group</Button>
          </div>
        )}
      </section>

      <Button onClick={saveLesson} disabled={!selectedClass}>
        Add Lesson
      </Button>
    </main>
  );
}
