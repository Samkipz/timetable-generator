"use client";

import { Button } from "./ui/button";

type Requirement = {
  id: string;
  className: string;
  classStream?: string;
  subjectIds: string[];
  isGroupLesson: boolean;
  groupName?: string;
  timesPerWeek: number;
  durationType: "single" | "double" | "mixed" | "custom";
  singlePeriods?: number;
  doublePeriods?: number;
  teacherIds: string[];
  preferences: {
    balanceType?: "balanced" | "custom" | "flexible";
  };
};

type Props = {
  requirements: Requirement[];
  subjects: Array<{ id: string; name: string; code?: string }>;
  teachers: Array<{ id: string; name: string; code: number }>;
  onEdit: (requirement: Requirement) => void;
  onDelete: (id: string) => void;
};

export function RequirementsList({
  requirements,
  subjects,
  teachers,
  onEdit,
  onDelete,
}: Props) {
  function getSubjectNames(subjectIds: string[]): string {
    return subjectIds
      .map((id) => {
        const subject = subjects.find((s) => s.id === id);
        return subject ? (subject.code ? `${subject.code}` : subject.name) : "";
      })
      .filter(Boolean)
      .join(" + ");
  }

  function getTeacherNames(teacherIds: string[]): string {
    return teacherIds
      .map((id) => {
        const teacher = teachers.find((t) => t.id === id);
        return teacher ? teacher.code.toString() : "";
      })
      .filter(Boolean)
      .join(", ");
  }

  function getDurationDisplay(req: Requirement): string {
    switch (req.durationType) {
      case "single":
        return `${req.timesPerWeek}x Single`;
      case "double":
        return `${req.timesPerWeek}x Double`;
      case "mixed":
      case "custom":
        return `${req.singlePeriods || 0} Single + ${
          req.doublePeriods || 0
        } Double`;
      default:
        return `${req.timesPerWeek}x`;
    }
  }

  if (requirements.length === 0) {
    return (
      <div className="rounded-md border p-6 text-center text-zinc-500">
        No requirements yet. Add a requirement to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requirements.map((req) => (
        <div
          key={req.id}
          className="flex items-start justify-between rounded-md border p-4"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-medium">
                {req.classStream
                  ? `${req.className} (${req.classStream})`
                  : req.className}
              </span>
              {req.isGroupLesson && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/20 dark:text-blue-200">
                  Group: {req.groupName || "Unnamed"}
                </span>
              )}
            </div>
            <div className="text-sm space-y-1">
              <div>
                <strong>Subject(s):</strong> {getSubjectNames(req.subjectIds)}
              </div>
              <div>
                <strong>Teacher(s):</strong> {getTeacherNames(req.teacherIds)}
              </div>
              <div>
                <strong>Frequency:</strong> {getDurationDisplay(req)} per week
              </div>
              <div>
                <strong>Balance:</strong>{" "}
                {req.preferences?.balanceType || "balanced"}
              </div>
            </div>
          </div>
          <div className="flex gap-2 ml-4">
            <Button variant="secondary" onClick={() => onEdit(req)}>
              Edit
            </Button>
            <Button variant="destructive" onClick={() => onDelete(req.id)}>
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
