"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useParams, useRouter } from "next/navigation";
import { TimetableGrid } from "@/components/TimetableGrid";
import { LessonFormModal } from "@/components/LessonFormModal";
import { LessonRequirementForm } from "@/components/LessonRequirementForm";
import { RequirementsList } from "@/components/RequirementsList";

type TimeBlock = {
  id: string;
  type: "period" | "break";
  name: string;
  start: string;
  end: string;
};

type DayGroup = {
  id: string;
  label: string;
  days: string[];
  blocks: TimeBlock[];
  open: boolean;
};

const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const STEPS = [
  { number: 1, name: "Basic Info", component: "BasicInfo" },
  { number: 2, name: "Bell Schedule", component: "BellSchedule" },
  { number: 3, name: "Classes", component: "Classes" },
  { number: 4, name: "Teachers", component: "Teachers" },
  { number: 5, name: "Lessons", component: "Lessons" },
  { number: 6, name: "Review", component: "Review" },
];

export default function CreateTimetablePage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId ?? null;
  const [currentStep, setCurrentStep] = useState(1);
  const [timetableId, setTimetableId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (!schoolId) {
      router.replace("/schools");
    }
  }, [schoolId, router]);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const updateFormData = useCallback((data: any) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
  }, []);

  if (!schoolId) return null;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 text-2xl font-semibold">Create New Timetable</h1>

      <div className="mb-12">
        <div className="flex items-center justify-between">
          {STEPS.map((step, idx) => (
            <div key={step.number} className="flex items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                  currentStep >= step.number
                    ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                    : "border-zinc-300 text-zinc-400 dark:border-zinc-700"
                }`}
              >
                {step.number}
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-1 w-20 ${
                    currentStep > step.number
                      ? "bg-black dark:bg-white"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 text-center text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].name}
        </div>
      </div>

      <StepContent
        currentStep={currentStep}
        schoolId={schoolId}
        timetableId={timetableId}
        setTimetableId={setTimetableId}
        formData={formData}
        updateFormData={updateFormData}
        nextStep={nextStep}
        prevStep={prevStep}
        router={router}
      />

      <div className="mt-8 flex justify-between">
        <Button
          variant="secondary"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          Previous
        </Button>
        <div className="flex gap-3">
          {currentStep < STEPS.length && (
            <Button
              onClick={async () => {
                if (currentStep === 2 && timetableId && formData.bellSchedule) {
                  try {
                    await fetch("/api/bell-schedule", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        timetableId,
                        bellSchedule: formData.bellSchedule,
                      }),
                    });
                  } catch (error) {
                    console.error("Failed to save bell schedule:", error);
                  }
                }
                nextStep();
              }}
              disabled={!validateStep(currentStep, formData)}
            >
              Next
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

function StepContent({
  currentStep,
  schoolId,
  timetableId,
  setTimetableId,
  formData,
  updateFormData,
  nextStep,
  prevStep,
  router,
}: any) {
  switch (currentStep) {
    case 1:
      return (
        <BasicInfoStep
          formData={formData}
          updateFormData={updateFormData}
          schoolId={schoolId}
          timetableId={timetableId}
          setTimetableId={setTimetableId}
        />
      );
    case 2:
      return (
        <BellScheduleStep
          formData={formData}
          updateFormData={updateFormData}
          timetableId={timetableId}
        />
      );
    case 3:
      return (
        <ClassesStep
          formData={formData}
          updateFormData={updateFormData}
          schoolId={schoolId}
        />
      );
    case 4:
      return (
        <TeachersStep
          formData={formData}
          updateFormData={updateFormData}
          schoolId={schoolId}
        />
      );
    case 5:
      return (
        <LessonsStep
          formData={{ ...formData, schoolId }}
          updateFormData={updateFormData}
          timetableId={timetableId}
        />
      );
    case 6:
      return (
        <ReviewStep
          formData={formData}
          timetableId={timetableId}
          schoolId={schoolId}
          router={router}
        />
      );
    default:
      return null;
  }
}

function validateStep(step: number, formData: any): boolean {
  switch (step) {
    case 1:
      return !!formData.name;
    case 2:
      const bellSchedule = formData.bellSchedule;
      if (
        !bellSchedule ||
        !bellSchedule.groups ||
        bellSchedule.groups.length === 0
      ) {
        return false;
      }
      return bellSchedule.groups.some(
        (group: any) =>
          group.blocks &&
          group.blocks.some((block: any) => block.type === "period")
      );
    case 3:
    case 4:
    case 5:
    case 6:
      return true;
    default:
      return false;
  }
}

function BasicInfoStep({
  formData,
  updateFormData,
  schoolId,
  timetableId,
  setTimetableId,
}: any) {
  const [name, setName] = useState(formData.name || "");
  const [term, setTerm] = useState(formData.term || "");

  useEffect(() => {
    updateFormData({ name, term });
  }, [name, term, updateFormData]);

  useEffect(() => {
    async function createTimetable() {
      if (!name || !schoolId || timetableId) return;

      try {
        const response = await fetch("/api/timetables", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ schoolId, name, term: term || undefined }),
        });

        if (response.ok) {
          const data = await response.json();
          setTimetableId(data.id);
        }
      } catch (error) {
        console.error("Failed to create timetable:", error);
      }
    }

    createTimetable();
  }, [name, term, schoolId, timetableId, setTimetableId]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-medium">Basic Information</h2>
      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Timetable Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. 2025 Term 1"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">
            Academic Term / Year (optional)
          </label>
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="e.g. Term 1 / 2025"
          />
        </div>
      </div>
    </div>
  );
}

function BellScheduleStep({ formData, updateFormData, timetableId }: any) {
  const [selectedDays, setSelectedDays] = useState<string[]>(
    formData.bellSchedule?.selectedDays || [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ]
  );
  const [groups, setGroups] = useState<DayGroup[]>(
    formData.bellSchedule?.groups || [
      {
        id: crypto.randomUUID(),
        label: "Monday–Friday",
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        blocks: [],
        open: true,
      },
    ]
  );

  useEffect(() => {
    updateFormData({
      bellSchedule: { selectedDays, groups },
    });
  }, [selectedDays, groups, updateFormData]);

  useEffect(() => {
    async function loadBellSchedule() {
      try {
        const response = await fetch(
          `/api/bell-schedule?timetableId=${timetableId}`
        );
        if (response.ok) {
          const data = await response.json();
          if (data && data.groups) {
            setGroups(data.groups.map((g: any) => ({ ...g, open: true })));
            const allDays = new Set<string>();
            data.groups.forEach((g: any) => {
              g.days.forEach((d: string) => allDays.add(d));
            });
            setSelectedDays(Array.from(allDays));
          }
        }
      } catch (error) {
        console.error("Failed to load bell schedule:", error);
      }
    }

    if (timetableId) {
      loadBellSchedule();
    }
  }, [timetableId]);

  function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  }

  function calculateDuration(start: string, end: string): number {
    if (!start || !end) return 40;
    return timeToMinutes(end) - timeToMinutes(start);
  }

  function toggleDay(day: string) {
    const newDays = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];
    setSelectedDays(newDays);
    updateFormData({
      bellSchedule: { selectedDays: newDays, groups },
    });
  }

  function addPeriod(groupId: string) {
    const updatedGroups = groups.map((g) => {
      if (g.id !== groupId) return g;
      const periods = g.blocks.filter((b) => b.type === "period");
      const periodCount = periods.length + 1;
      let startTime = "08:00";
      let endTime = "08:40";

      if (g.blocks.length > 0) {
        const firstPeriod = periods.find((p) => p.start && p.end);
        const duration = firstPeriod
          ? calculateDuration(firstPeriod.start, firstPeriod.end)
          : 40;
        const lastBlock = g.blocks[g.blocks.length - 1];
        if (lastBlock && lastBlock.end) {
          startTime = lastBlock.end;
          endTime = minutesToTime(timeToMinutes(startTime) + duration);
        }
      }

      return {
        ...g,
        blocks: [
          ...g.blocks,
          {
            id: crypto.randomUUID(),
            type: "period" as const,
            name: `Period ${periodCount}`,
            start: startTime,
            end: endTime,
          },
        ],
      };
    });
    setGroups(updatedGroups);
    updateFormData({
      bellSchedule: { selectedDays, groups: updatedGroups },
    });
  }

  function addBreakAfter(groupId: string, afterBlockId: string) {
    const updatedGroups = groups.map((g) => {
      if (g.id !== groupId) return g;
      const idx = g.blocks.findIndex((b) => b.id === afterBlockId);
      if (idx === -1) return g;

      const afterBlock = g.blocks[idx];
      let breakStart = "";
      let breakEnd = "";

      if (afterBlock && afterBlock.end) {
        breakStart = afterBlock.end;
        breakEnd = minutesToTime(timeToMinutes(breakStart) + 10);
      }

      const copy = g.blocks.slice();
      copy.splice(idx + 1, 0, {
        id: crypto.randomUUID(),
        type: "break" as const,
        name: "Break",
        start: breakStart,
        end: breakEnd,
      });
      return { ...g, blocks: copy };
    });
    setGroups(updatedGroups);
    updateFormData({
      bellSchedule: { selectedDays, groups: updatedGroups },
    });
  }

  function removeBlock(groupId: string, blockId: string) {
    const updatedGroups = groups.map((g) =>
      g.id === groupId
        ? { ...g, blocks: g.blocks.filter((b) => b.id !== blockId) }
        : g
    );
    setGroups(updatedGroups);
    updateFormData({
      bellSchedule: { selectedDays, groups: updatedGroups },
    });
  }

  function updateBlock(
    groupId: string,
    blockId: string,
    key: keyof TimeBlock,
    value: string
  ) {
    const updatedGroups = groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        blocks: g.blocks.map((b) =>
          b.id === blockId ? ({ ...b, [key]: value } as TimeBlock) : b
        ),
      };
    });
    setGroups(updatedGroups);
    updateFormData({
      bellSchedule: { selectedDays, groups: updatedGroups },
    });
  }

  const selectedDaysLabel = useMemo(
    () => selectedDays.join(", "),
    [selectedDays]
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-medium">Bell Schedule</h2>

      <section>
        <h3 className="mb-2 text-lg font-medium">Select Days</h3>
        <div className="flex flex-wrap gap-3">
          {WEEK_DAYS.map((day) => (
            <label key={day} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectedDays.includes(day)}
                onChange={() => toggleDay(day)}
              />
              {day}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Selected: {selectedDaysLabel || "None"}
        </p>
      </section>

      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.id} className="rounded-md border">
            <button
              className="flex w-full items-center justify-between px-4 py-3"
              onClick={() =>
                setGroups((prev) =>
                  prev.map((g) =>
                    g.id === group.id ? { ...g, open: !g.open } : g
                  )
                )
              }
            >
              <div>
                <div className="text-base font-medium">{group.label}</div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {group.days.join(", ")}
                </div>
              </div>
              <span className="text-sm">{group.open ? "▾" : "▸"}</span>
            </button>
            {group.open && (
              <div className="border-t px-4 py-4">
                <div className="mb-4 flex gap-2">
                  <Button onClick={() => addPeriod(group.id)}>
                    Add Period
                  </Button>
                </div>
                <div className="space-y-3">
                  {group.blocks.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-end gap-3 rounded-md border p-3"
                    >
                      <div className="w-40">
                        <label className="mb-1 block text-xs font-medium">
                          {b.type === "period" ? "Period Name" : "Break Name"}
                        </label>
                        <Input
                          value={b.name}
                          onChange={(e) =>
                            updateBlock(group.id, b.id, "name", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium">
                          Start
                        </label>
                        <Input
                          type="time"
                          value={b.start}
                          onChange={(e) =>
                            updateBlock(group.id, b.id, "start", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium">
                          End
                        </label>
                        <Input
                          type="time"
                          value={b.end}
                          onChange={(e) =>
                            updateBlock(group.id, b.id, "end", e.target.value)
                          }
                        />
                      </div>
                      <div className="ml-auto flex gap-2">
                        {b.type === "period" && (
                          <Button
                            variant="secondary"
                            onClick={() => addBreakAfter(group.id, b.id)}
                          >
                            Add Break After
                          </Button>
                        )}
                        <Button
                          variant="destructive"
                          onClick={() => removeBlock(group.id, b.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ClassesStep({ formData, updateFormData, schoolId }: any) {
  const [items, setItems] = useState<any[]>(formData.classes || []);
  const [name, setName] = useState("");
  const [stream, setStream] = useState("");
  const [numStudents, setNumStudents] = useState<string>("");

  useEffect(() => {
    if (!schoolId) return;

    async function loadClasses() {
      try {
        const response = await fetch(`/api/classes?schoolId=${schoolId}`);
        if (response.ok) {
          const data = await response.json();
          setItems(data);
          updateFormData({ classes: data });
        }
      } catch (error) {
        console.error("Failed to load classes:", error);
      }
    }

    loadClasses();
  }, [schoolId, updateFormData]);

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
        const updated = [newItem, ...items];
        setItems(updated);
        updateFormData({ classes: updated });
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
        const updated = items.filter((it: any) => it.id !== id);
        setItems(updated);
        updateFormData({ classes: updated });
      } else {
        alert("Failed to delete class");
      }
    } catch (error) {
      console.error("Failed to delete class:", error);
      alert("Failed to delete class");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-medium">Classes</h2>
      <div className="grid gap-3 sm:grid-cols-4">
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
            {items.map((it: any) => (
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
    </div>
  );
}

function TeachersStep({ formData, updateFormData, schoolId }: any) {
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>(
    formData.selectedTeacherIds || []
  );
  const [allTeachers, setAllTeachers] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [unavailable, setUnavailable] = useState<string>("");
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectCode, setNewSubjectCode] = useState("");

  // Load existing teachers and subjects
  useEffect(() => {
    if (!schoolId) return;

    async function loadData() {
      try {
        const [teachersRes, subjectsRes] = await Promise.all([
          fetch(`/api/teachers?schoolId=${schoolId}`),
          fetch(`/api/subjects?schoolId=${schoolId}`),
        ]);

        if (teachersRes.ok) {
          const teachersData = await teachersRes.json();
          setAllTeachers(teachersData);
        }

        if (subjectsRes.ok) {
          const subjectsData = await subjectsRes.json();
          setSubjects(subjectsData);
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      }
    }

    loadData();
  }, [schoolId]);

  // Update form data when selected teachers change
  useEffect(() => {
    const selected = allTeachers.filter((t) => selectedTeachers.includes(t.id));
    updateFormData({
      teachers: selected,
      selectedTeacherIds: selectedTeachers,
    });
  }, [selectedTeachers, allTeachers, updateFormData]);

  function toggleTeacherSelection(teacherId: string) {
    setSelectedTeachers((prev) =>
      prev.includes(teacherId)
        ? prev.filter((id) => id !== teacherId)
        : [...prev, teacherId]
    );
  }

  async function createSubject() {
    if (!schoolId || !newSubjectName.trim()) return;

    try {
      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          name: newSubjectName.trim(),
          code: newSubjectCode.trim() || undefined,
        }),
      });

      if (response.ok) {
        const newSubject = await response.json();
        setSubjects((prev) => [...prev, newSubject]);
        setSelectedSubjectIds((prev) => [...prev, newSubject.id]);
        setNewSubjectName("");
        setNewSubjectCode("");
      } else {
        alert("Failed to create subject");
      }
    } catch (error) {
      console.error("Failed to create subject:", error);
      alert("Failed to create subject");
    }
  }

  async function addNewTeacher() {
    if (!schoolId || !name.trim() || selectedSubjectIds.length === 0) return;

    const maxExisting = allTeachers.reduce(
      (m: number, t: any) => (t.code && t.code > m ? t.code : m),
      0
    );
    const code = maxExisting + 1;

    try {
      const response = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          name: name.trim(),
          code,
          subjectIds: selectedSubjectIds,
          unavailable: unavailable || undefined,
        }),
      });

      if (response.ok) {
        const newTeacher = await response.json();
        const updated = [...allTeachers, newTeacher].sort(
          (a: any, b: any) => a.code - b.code
        );
        setAllTeachers(updated);
        setSelectedTeachers((prev) => [...prev, newTeacher.id]);
        setName("");
        setSelectedSubjectIds([]);
        setUnavailable("");
        setShowAddForm(false);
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
        const updated = allTeachers.filter((t: any) => t.id !== id);
        setAllTeachers(updated);
        setSelectedTeachers((prev) => prev.filter((tid) => tid !== id));
      } else {
        alert("Failed to delete teacher");
      }
    } catch (error) {
      console.error("Failed to delete teacher:", error);
      alert("Failed to delete teacher");
    }
  }

  const selectedTeachersList = allTeachers.filter((t) =>
    selectedTeachers.includes(t.id)
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-medium">Teachers</h2>

      {/* Select Existing Teachers Section */}
      {allTeachers.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-medium">Select Existing Teachers</h3>
          <div className="max-h-64 overflow-y-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-black/5 dark:bg-white/5">
                <tr>
                  <th className="px-4 py-2 text-left w-12"></th>
                  <th className="px-4 py-2 text-left">Code</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Subjects</th>
                  <th className="px-4 py-2 text-left">Unavailable</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {allTeachers.map((t: any) => {
                  const isSelected = selectedTeachers.includes(t.id);
                  const subjectsDisplay = Array.isArray(t.subjects)
                    ? t.subjects.map((s: any) => s.name || s).join(", ")
                    : (t.subjects || []).join(", ");

                  return (
                    <tr
                      key={t.id}
                      className={`border-t cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 ${
                        isSelected ? "bg-blue-50 dark:bg-blue-900/20" : ""
                      }`}
                      onClick={() => toggleTeacherSelection(t.id)}
                    >
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleTeacherSelection(t.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                      <td className="px-4 py-2">{t.code}</td>
                      <td className="px-4 py-2">{t.name}</td>
                      <td className="px-4 py-2">{subjectsDisplay}</td>
                      <td className="px-4 py-2">{t.unavailable || "-"}</td>
                      <td
                        className="px-4 py-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="destructive"
                          onClick={() => remove(t.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add New Teacher Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Add New Teacher</h3>
          {!showAddForm && (
            <Button onClick={() => setShowAddForm(true)}>
              Add New Teacher
            </Button>
          )}
        </div>

        {showAddForm && (
          <div className="rounded-md border p-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Teacher Name *
                </label>
                <Input
                  placeholder="Teacher Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Unavailable (optional)
                </label>
                <Input
                  placeholder="Unavailable (optional)"
                  value={unavailable}
                  onChange={(e) => setUnavailable(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Subjects *
              </label>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {subjects.map((subject) => (
                    <label
                      key={subject.id}
                      className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSubjectIds.includes(subject.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedSubjectIds((prev) => [
                              ...prev,
                              subject.id,
                            ]);
                          } else {
                            setSelectedSubjectIds((prev) =>
                              prev.filter((id) => id !== subject.id)
                            );
                          }
                        }}
                      />
                      <span>
                        {subject.code ? `${subject.code} - ` : ""}
                        {subject.name}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Create New Subject */}
                <div className="rounded-md border p-3 space-y-2">
                  <div className="text-sm font-medium">Create New Subject</div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Input
                      placeholder="Subject Name *"
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                    />
                    <Input
                      placeholder="Subject Code (optional)"
                      value={newSubjectCode}
                      onChange={(e) => setNewSubjectCode(e.target.value)}
                    />
                    <Button
                      onClick={createSubject}
                      disabled={!newSubjectName.trim()}
                    >
                      Add Subject
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={addNewTeacher}
                disabled={!name.trim() || selectedSubjectIds.length === 0}
              >
                Add Teacher
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowAddForm(false);
                  setName("");
                  setSelectedSubjectIds([]);
                  setUnavailable("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Selected Teachers Summary */}
      {selectedTeachersList.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-medium">
            Selected Teachers ({selectedTeachersList.length})
          </h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-black/5 dark:bg-white/5">
                <tr>
                  <th className="px-4 py-2 text-left">Code</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Subjects</th>
                  <th className="px-4 py-2 text-left">Unavailable</th>
                </tr>
              </thead>
              <tbody>
                {selectedTeachersList.map((t: any) => {
                  const subjectsDisplay = Array.isArray(t.subjects)
                    ? t.subjects.map((s: any) => s.name || s).join(", ")
                    : (t.subjects || []).join(", ");

                  return (
                    <tr key={t.id} className="border-t">
                      <td className="px-4 py-2">{t.code}</td>
                      <td className="px-4 py-2">{t.name}</td>
                      <td className="px-4 py-2">{subjectsDisplay}</td>
                      <td className="px-4 py-2">{t.unavailable || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {allTeachers.length === 0 && !showAddForm && (
        <div className="rounded-md border p-6 text-center text-zinc-500">
          No teachers found for this school. Click "Add New Teacher" to create
          one.
        </div>
      )}
    </div>
  );
}

function LessonsStep({ formData, updateFormData, timetableId }: any) {
  const [mode, setMode] = useState<"requirements" | "timetable">(
    "requirements"
  );
  const [requirements, setRequirements] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>(formData.lessons || []);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [requirementFormOpen, setRequirementFormOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<any>(null);
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [selectedPeriod, setSelectedPeriod] = useState<number>(1);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState<any>(null);

  const classes = formData.classes || [];
  const teachers = formData.teachers || [];
  const bellSchedule = formData.bellSchedule;
  const schoolId = formData.schoolId;

  // Load requirements, lessons, and subjects
  useEffect(() => {
    async function loadData() {
      if (!timetableId) return;

      try {
        const [requirementsRes, lessonsRes, subjectsRes] = await Promise.all([
          fetch(`/api/lesson-requirements?timetableId=${timetableId}`),
          fetch(`/api/lessons?timetableId=${timetableId}`),
          schoolId ? fetch(`/api/subjects?schoolId=${schoolId}`) : null,
        ]);

        if (requirementsRes.ok) {
          const requirementsData = await requirementsRes.json();
          setRequirements(requirementsData);
        }

        if (lessonsRes.ok) {
          const lessonsData = await lessonsRes.json();
          const filtered = selectedClassId
            ? lessonsData.filter(
                (l: any) =>
                  l.classId === selectedClassId && l.day && l.periodStart
              )
            : lessonsData.filter((l: any) => l.day && l.periodStart);
          setLessons(filtered);
          updateFormData({ lessons: filtered });
        }

        if (subjectsRes?.ok) {
          const subjectsData = await subjectsRes.json();
          setSubjects(subjectsData);
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      }
    }

    loadData();
  }, [timetableId, schoolId, selectedClassId, updateFormData]);

  const selectedClass = useMemo(() => {
    return classes.find((c: any) => c.id === selectedClassId);
  }, [classes, selectedClassId]);

  // Get periods from bell schedule
  const periods = useMemo(() => {
    if (!bellSchedule?.groups?.[0]?.blocks) return [];
    return bellSchedule.groups[0].blocks.filter(
      (b: any) => b.type === "period"
    );
  }, [bellSchedule]);

  function handleCellClick(day: string, period: number) {
    if (!selectedClassId) {
      alert("Please select a class first");
      return;
    }
    setSelectedDay(day);
    setSelectedPeriod(period);
    setEditingLesson(null);
    setConflicts([]);

    // Check for conflicts
    checkConflicts(day, period, period);

    setLessonModalOpen(true);
  }

  function handleLessonClick(lesson: any) {
    setEditingLesson(lesson);
    setSelectedDay(lesson.day);
    setSelectedPeriod(lesson.periodStart);
    setConflicts([]);
    setLessonModalOpen(true);
  }

  async function checkConflicts(
    day: string,
    periodStart: number,
    periodEnd: number
  ) {
    if (!timetableId) return;

    try {
      const response = await fetch(
        `/api/lessons/conflicts?timetableId=${timetableId}&day=${day}&periodStart=${periodStart}&periodEnd=${periodEnd}${
          editingLesson ? `&excludeLessonId=${editingLesson.id}` : ""
        }`
      );
      if (response.ok) {
        const data = await response.json();
        setConflicts(data.conflicts || []);
      }
    } catch (error) {
      console.error("Failed to check conflicts:", error);
    }
  }

  async function handleSaveLesson(lessonData: any) {
    if (!timetableId || !selectedClass) return;

    const displayName = selectedClass.stream
      ? `${selectedClass.name} (${selectedClass.stream})`
      : selectedClass.name;

    try {
      const response = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timetableId,
          classId: selectedClassId,
          className: displayName,
          classStream: selectedClass.stream,
          ...lessonData,
        }),
      });

      if (response.ok) {
        const newLesson = await response.json();
        const updated = editingLesson
          ? lessons.map((l: any) => (l.id === editingLesson.id ? newLesson : l))
          : [newLesson, ...lessons];
        setLessons(updated);
        updateFormData({ lessons: updated });
        setLessonModalOpen(false);
        setEditingLesson(null);
      } else {
        const error = await response.json();
        if (error.conflicts) {
          setConflicts(error.conflicts);
          alert("Conflicts detected. Please review and adjust.");
        } else {
          alert(error.error || "Failed to save lesson");
        }
      }
    } catch (error) {
      console.error("Failed to save lesson:", error);
      alert("Failed to save lesson");
    }
  }

  async function handleDeleteLesson(lessonId: string) {
    if (!confirm("Are you sure you want to delete this lesson?")) return;

    try {
      const response = await fetch("/api/lessons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lessonId }),
      });

      if (response.ok) {
        const updated = lessons.filter((l: any) => l.id !== lessonId);
        setLessons(updated);
        updateFormData({ lessons: updated });
        setLessonModalOpen(false);
        setEditingLesson(null);
      } else {
        alert("Failed to delete lesson");
      }
    } catch (error) {
      console.error("Failed to delete lesson:", error);
      alert("Failed to delete lesson");
    }
  }

  async function handleSaveRequirement(requirementData: any) {
    if (!timetableId) return;

    // Find the selected class to get className and classStream
    const selectedClass = classes.find(
      (c: any) => c.id === requirementData.classId
    );
    if (!selectedClass) {
      alert("Selected class not found");
      return;
    }

    const displayName = selectedClass.stream
      ? `${selectedClass.name} (${selectedClass.stream})`
      : selectedClass.name;

    try {
      const response = await fetch("/api/lesson-requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timetableId,
          className: displayName,
          classStream: selectedClass.stream,
          ...requirementData,
        }),
      });

      if (response.ok) {
        const newRequirement = await response.json();
        const updated = editingRequirement
          ? requirements.map((r: any) =>
              r.id === editingRequirement.id ? newRequirement : r
            )
          : [newRequirement, ...requirements];
        setRequirements(updated);
        setRequirementFormOpen(false);
        setEditingRequirement(null);
      } else {
        const error = await response.json();
        alert(error.error || "Failed to save requirement");
      }
    } catch (error) {
      console.error("Failed to save requirement:", error);
      alert("Failed to save requirement");
    }
  }

  async function handleDeleteRequirement(requirementId: string) {
    if (!confirm("Are you sure you want to delete this requirement?")) return;

    try {
      const response = await fetch("/api/lesson-requirements", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: requirementId }),
      });

      if (response.ok) {
        const updated = requirements.filter((r: any) => r.id !== requirementId);
        setRequirements(updated);
      } else {
        alert("Failed to delete requirement");
      }
    } catch (error) {
      console.error("Failed to delete requirement:", error);
      alert("Failed to delete requirement");
    }
  }

  async function handleGenerateTimetable() {
    if (!timetableId) return;

    setIsGenerating(true);
    setGenerationResult(null);

    try {
      const response = await fetch("/api/timetable/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timetableId,
          replaceExisting: false,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setGenerationResult(result);

        // Reload lessons
        const lessonsRes = await fetch(
          `/api/lessons?timetableId=${timetableId}`
        );
        if (lessonsRes.ok) {
          const lessonsData = await lessonsRes.json();
          const filtered = selectedClassId
            ? lessonsData.filter(
                (l: any) =>
                  l.classId === selectedClassId && l.day && l.periodStart
              )
            : lessonsData.filter((l: any) => l.day && l.periodStart);
          setLessons(filtered);
          updateFormData({ lessons: filtered });
        }
      } else {
        const error = await response.json();
        alert(error.error || "Failed to generate timetable");
      }
    } catch (error) {
      console.error("Failed to generate timetable:", error);
      alert("Failed to generate timetable");
    } finally {
      setIsGenerating(false);
    }
  }

  const teachersWithSubjects = useMemo(() => {
    return teachers.map((teacher: any) => ({
      ...teacher,
      subjects: teacher.subjects || [],
    }));
  }, [teachers]);

  if (
    !bellSchedule ||
    !bellSchedule.groups ||
    bellSchedule.groups.length === 0
  ) {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-medium">Add Lessons</h2>
        <div className="rounded-md border p-6 text-center text-zinc-500">
          Please set up the bell schedule first before adding lessons.
        </div>
      </div>
    );
  }

  const filteredLessons = selectedClassId
    ? lessons.filter(
        (l: any) => l.classId === selectedClassId && l.day && l.periodStart
      )
    : lessons.filter((l: any) => l.day && l.periodStart);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-medium">Add Lessons</h2>
        <div className="flex gap-2">
          <Button
            variant={mode === "requirements" ? "default" : "secondary"}
            onClick={() => setMode("requirements")}
          >
            Requirements
          </Button>
          <Button
            variant={mode === "timetable" ? "default" : "secondary"}
            onClick={() => setMode("timetable")}
            disabled={lessons.length === 0}
          >
            Timetable View
          </Button>
        </div>
      </div>

      {mode === "requirements" ? (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Lesson Requirements</h3>
            <Button
              onClick={() => {
                setEditingRequirement(null);
                setRequirementFormOpen(true);
              }}
            >
              Add Requirement
            </Button>
          </div>

          <RequirementsList
            requirements={requirements}
            subjects={subjects}
            teachers={teachers}
            onEdit={(req) => {
              setEditingRequirement(req);
              setRequirementFormOpen(true);
            }}
            onDelete={handleDeleteRequirement}
          />

          {requirements.length > 0 && (
            <div className="flex justify-end gap-2 pt-4">
              <Button onClick={handleGenerateTimetable} disabled={isGenerating}>
                {isGenerating ? "Generating..." : "Generate Timetable"}
              </Button>
            </div>
          )}

          {generationResult && (
            <div
              className={`rounded-md border p-4 ${
                generationResult.conflicts?.length > 0
                  ? "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20"
                  : "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
              }`}
            >
              <div className="text-sm">
                <strong>Generation Result:</strong> {generationResult.generated}{" "}
                lessons created
                {generationResult.conflicts?.length > 0 && (
                  <div className="mt-2">
                    <strong>Conflicts:</strong>
                    <ul className="list-disc list-inside mt-1">
                      {generationResult.conflicts.map(
                        (c: string, idx: number) => (
                          <li key={idx}>{c}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <LessonRequirementForm
            open={requirementFormOpen}
            onClose={() => {
              setRequirementFormOpen(false);
              setEditingRequirement(null);
            }}
            onSubmit={handleSaveRequirement}
            initialRequirement={editingRequirement}
            classes={classes}
            subjects={subjects}
            teachers={teachersWithSubjects}
            availablePeriods={periods.length}
          />
        </>
      ) : (
        <>
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium">
              Select Class
            </label>
            <Select
              value={selectedClassId}
              onValueChange={(id) => {
                setSelectedClassId(id);
                setLessonModalOpen(false);
              }}
              options={[
                { value: "", label: "All Classes" },
                ...classes.map((c: any) => {
                  const label = c.stream ? `${c.name} (${c.stream})` : c.name;
                  return { value: c.id, label };
                }),
              ]}
            />
          </div>

          {selectedClassId && (
            <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
              <div className="text-sm">
                <strong>Viewing lessons for:</strong>{" "}
                {selectedClass?.stream
                  ? `${selectedClass.name} (${selectedClass.stream})`
                  : selectedClass?.name}
              </div>
            </div>
          )}

          {selectedClassId ? (
            <TimetableGrid
              bellSchedule={bellSchedule}
              lessons={filteredLessons}
              selectedClassId={selectedClassId}
              onCellClick={handleCellClick}
              onLessonClick={handleLessonClick}
              subjects={subjects}
              teachers={teachers}
            />
          ) : (
            <div className="rounded-md border p-6 text-center text-zinc-500">
              Please select a class to view and edit lessons.
            </div>
          )}

          <LessonFormModal
            open={lessonModalOpen}
            onClose={() => {
              setLessonModalOpen(false);
              setEditingLesson(null);
              setConflicts([]);
            }}
            onSubmit={handleSaveLesson}
            initialLesson={editingLesson}
            day={selectedDay}
            periodStart={selectedPeriod}
            periodEnd={selectedPeriod}
            subjects={subjects}
            teachers={teachers}
            availablePeriods={periods.length}
            conflicts={conflicts}
          />
        </>
      )}
    </div>
  );
}

function ReviewStep({ formData, timetableId, schoolId, router }: any) {
  async function handleFinish() {
    if (!timetableId) return;

    try {
      if (formData.bellSchedule) {
        await fetch("/api/bell-schedule", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            timetableId,
            bellSchedule: formData.bellSchedule,
          }),
        });
      }

      router.push(`/school/${schoolId}/timetable/${timetableId}`);
    } catch (error) {
      console.error("Failed to save timetable:", error);
      alert("Failed to save timetable");
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-medium">Review & Complete</h2>
      <div className="rounded-md border p-6">
        <h3 className="mb-4 font-medium">Summary</h3>
        <pre className="max-h-96 overflow-auto text-xs">
          {JSON.stringify(formData, null, 2)}
        </pre>
      </div>
      <Button onClick={handleFinish} disabled={!timetableId}>
        Complete
      </Button>
    </div>
  );
}
