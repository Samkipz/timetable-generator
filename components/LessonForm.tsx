"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Select } from "./ui/select";

type Props = {
  classes: { id: string; name: string }[];
  teachers: { id: string; name: string; code?: number }[];
  onSubmit: (data: any) => void;
};

export function LessonForm({ classes, teachers, onSubmit }: Props) {
  const [classId, setClassId] = useState("");
  const [timesPerWeek, setTimesPerWeek] = useState(1);
  const [duration, setDuration] = useState<"single" | "double">("single");
  const [groupName, setGroupName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [subjects, setSubjects] = useState("");

  return (
    <div className="space-y-4">
      <Select
        value={classId}
        onValueChange={setClassId}
        options={[
          { value: "", label: "Select Class..." },
          ...classes.map((c) => ({ value: c.id, label: c.name })),
        ]}
      />
      <div className="flex gap-3">
        <Input
          type="number"
          value={timesPerWeek}
          onChange={(e) => setTimesPerWeek(Number(e.target.value))}
        />
        <Select
          value={duration}
          onValueChange={(v) => setDuration(v as any)}
          options={[
            { value: "single", label: "Single" },
            { value: "double", label: "Double" },
          ]}
        />
      </div>
      <div className="flex gap-3">
        <Input
          placeholder="Group (optional)"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        />
        <Select
          value={teacherId}
          onValueChange={setTeacherId}
          options={[
            { value: "", label: "Teacher..." },
            ...teachers.map((t) => ({
              value: t.id,
              label: `${typeof t.code === "number" ? `${t.code} - ` : ""}${
                t.name
              }`,
            })),
          ]}
        />
        <Input
          placeholder="Subject codes (e.g., MAT, ENG)"
          value={subjects}
          onChange={(e) => setSubjects(e.target.value)}
        />
      </div>
      <Button
        onClick={() =>
          onSubmit({
            classId,
            timesPerWeek,
            duration,
            groupName,
            teacherId,
            subjects: subjects
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter((s) => /^[A-Z]{2,3}$/.test(s)),
          })
        }
        disabled={!classId}
      >
        Add Lesson
      </Button>
    </div>
  );
}
