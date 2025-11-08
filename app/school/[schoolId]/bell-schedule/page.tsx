"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

export default function BellSchedulePage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const schoolId = params?.schoolId;
  const [selectedDays, setSelectedDays] = useState<string[]>([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ]);
  const [groups, setGroups] = useState<DayGroup[]>([
    {
      id: crypto.randomUUID(),
      label: "Monday–Friday",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      blocks: [],
      open: true,
    },
  ]);
  const [timetableId, setTimetableId] = useState<string | null>(null);
  const [timetables, setTimetables] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) return;

    async function loadData() {
      try {
        const timetablesResponse = await fetch(
          `/api/timetables?schoolId=${schoolId}`
        );
        if (timetablesResponse.ok) {
          const timetablesData = await timetablesResponse.json();
          setTimetables(timetablesData);

          if (timetablesData.length > 0) {
            const initialTimetableId = timetablesData[0].id;
            setTimetableId(initialTimetableId);
            await loadBellSchedule(initialTimetableId);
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

  async function loadBellSchedule(id: string) {
    try {
      const response = await fetch(`/api/bell-schedule?timetableId=${id}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.groups) {
          setGroups(data.groups.map((g: any) => ({ ...g, open: true })));
          const allDays = new Set<string>();
          data.groups.forEach((g: any) => {
            g.days.forEach((d: string) => allDays.add(d));
          });
          setSelectedDays(Array.from(allDays));
        } else {
          setGroups([
            {
              id: crypto.randomUUID(),
              label: "Monday–Friday",
              days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              blocks: [],
              open: true,
            },
          ]);
          setSelectedDays([
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to load bell schedule:", error);
    }
  }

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
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function addPeriod(groupId: string) {
    setGroups((prev) =>
      prev.map((g) => {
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
      })
    );
  }

  function addBreakAfter(groupId: string, afterBlockId: string) {
    setGroups((prev) =>
      prev.map((g) => {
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
      })
    );
  }

  function removeBlock(groupId: string, blockId: string) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, blocks: g.blocks.filter((b) => b.id !== blockId) }
          : g
      )
    );
  }

  function updateBlock(
    groupId: string,
    blockId: string,
    key: keyof TimeBlock,
    value: string
  ) {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          blocks: g.blocks.map((b) =>
            b.id === blockId ? ({ ...b, [key]: value } as TimeBlock) : b
          ),
        };
      })
    );
  }

  const selectedDaysLabel = useMemo(
    () => selectedDays.join(", "),
    [selectedDays]
  );

  async function saveSchedule() {
    if (!timetableId) {
      alert("Please select a timetable first");
      return;
    }

    try {
      const response = await fetch("/api/bell-schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timetableId,
          bellSchedule: { selectedDays, groups },
        }),
      });

      if (response.ok) {
        alert("Bell schedule saved");
      } else {
        alert("Failed to save bell schedule");
      }
    } catch (error) {
      console.error("Failed to save bell schedule:", error);
      alert("Failed to save bell schedule");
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
        <h1 className="mb-6 text-2xl font-semibold">Bell Schedule</h1>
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
        <h1 className="text-2xl font-semibold">Bell Schedule</h1>
        <div className="flex gap-3">
          {timetables.length > 1 && (
            <select
              value={timetableId || ""}
              onChange={(e) => {
                setTimetableId(e.target.value);
                loadBellSchedule(e.target.value);
              }}
              className="rounded border px-3 py-2"
            >
              {timetables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
          <Button onClick={saveSchedule}>Save</Button>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-2 text-lg font-medium">Select Days</h2>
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
    </main>
  );
}
