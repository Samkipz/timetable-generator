"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select } from "./ui/select";

type Subject = {
  id: string;
  name: string;
  code?: string;
};

type Teacher = {
  id: string;
  name: string;
  code: number;
};

type Lesson = {
  id?: string;
  day: string;
  periodStart: number;
  periodEnd: number;
  subjectIds: string[];
  teacherIds: string[];
  roomId?: string;
  lessonType?: string;
  notes?: string;
  groupId?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (lesson: Lesson) => Promise<void>;
  initialLesson?: Lesson;
  day: string;
  periodStart: number;
  periodEnd: number;
  subjects: Subject[];
  teachers: Teacher[];
  availablePeriods: number;
  conflicts?: Array<{ type: string; lesson: any }>;
};

export function LessonFormModal({
  open,
  onClose,
  onSubmit,
  initialLesson,
  day,
  periodStart,
  periodEnd,
  subjects,
  teachers,
  availablePeriods,
  conflicts = [],
}: Props) {
  const [subjectIds, setSubjectIds] = useState<string[]>(
    initialLesson?.subjectIds || []
  );
  const [teacherIds, setTeacherIds] = useState<string[]>(
    initialLesson?.teacherIds || []
  );
  const [roomId, setRoomId] = useState(initialLesson?.roomId || "");
  const [lessonType, setLessonType] = useState(
    initialLesson?.lessonType || "regular"
  );
  const [notes, setNotes] = useState(initialLesson?.notes || "");
  const [groupId, setGroupId] = useState(initialLesson?.groupId || "");
  const [selectedPeriodEnd, setSelectedPeriodEnd] = useState(
    initialLesson?.periodEnd || periodEnd
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialLesson) {
      setSubjectIds(initialLesson.subjectIds);
      setTeacherIds(initialLesson.teacherIds);
      setRoomId(initialLesson.roomId || "");
      setLessonType(initialLesson.lessonType || "regular");
      setNotes(initialLesson.notes || "");
      setGroupId(initialLesson.groupId || "");
      setSelectedPeriodEnd(initialLesson.periodEnd);
    } else {
      setSubjectIds([]);
      setTeacherIds([]);
      setRoomId("");
      setLessonType("regular");
      setNotes("");
      setGroupId("");
      setSelectedPeriodEnd(periodEnd);
    }
  }, [initialLesson, periodEnd]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subjectIds.length === 0 || teacherIds.length === 0) {
      alert("Please select at least one subject and one teacher");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        id: initialLesson?.id,
        day,
        periodStart,
        periodEnd: selectedPeriodEnd,
        subjectIds,
        teacherIds,
        roomId: roomId || undefined,
        lessonType: lessonType || undefined,
        notes: notes || undefined,
        groupId: groupId || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to save lesson:", error);
      alert("Failed to save lesson");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSubject = (subjectId: string) => {
    setSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const toggleTeacher = (teacherId: string) => {
    setTeacherIds((prev) =>
      prev.includes(teacherId)
        ? prev.filter((id) => id !== teacherId)
        : [...prev, teacherId]
    );
  };

  // Filter teachers by selected subjects (if any subject is selected)
  const availableTeachers =
    subjects.length > 0 && subjectIds.length > 0
      ? teachers.filter((teacher) => {
          // This is a simplified check - in reality, you'd check teacher's subjects
          return true; // For now, show all teachers
        })
      : teachers;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-md bg-white p-6 text-black dark:bg-zinc-900 dark:text-white">
        <h3 className="mb-4 text-lg font-medium">
          {initialLesson ? "Edit Lesson" : "Add Lesson"}
        </h3>

        <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
          <div className="text-sm">
            <strong>Day:</strong> {day} | <strong>Period:</strong> {periodStart}
            {selectedPeriodEnd > periodStart ? `-${selectedPeriodEnd}` : ""}
          </div>
        </div>

        {conflicts.length > 0 && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
            <div className="text-sm font-medium text-red-800 dark:text-red-200">
              ⚠️ Conflicts Detected:
            </div>
            <ul className="mt-2 list-disc list-inside text-xs text-red-700 dark:text-red-300">
              {conflicts.map((conflict, idx) => (
                <li key={idx}>
                  {conflict.type} conflict: {conflict.lesson.className}
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Duration */}
          <div>
            <label className="mb-2 block text-sm font-medium">Duration</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={selectedPeriodEnd === periodStart}
                  onChange={() => setSelectedPeriodEnd(periodStart)}
                />
                Single Period
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={selectedPeriodEnd > periodStart}
                  onChange={() =>
                    setSelectedPeriodEnd(
                      Math.min(periodStart + 1, availablePeriods)
                    )
                  }
                />
                Double Period
              </label>
            </div>
            {selectedPeriodEnd > periodStart && (
              <div className="mt-2">
                <label className="mb-1 block text-xs">End Period</label>
                <Input
                  type="number"
                  min={periodStart + 1}
                  max={availablePeriods}
                  value={selectedPeriodEnd}
                  onChange={(e) =>
                    setSelectedPeriodEnd(
                      parseInt(e.target.value) || periodStart
                    )
                  }
                  className="w-24"
                />
              </div>
            )}
          </div>

          {/* Subjects */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Subject(s) *
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto rounded-md border p-2">
              {subjects.map((subject) => (
                <label
                  key={subject.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                    subjectIds.includes(subject.id)
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={subjectIds.includes(subject.id)}
                    onChange={() => toggleSubject(subject.id)}
                  />
                  <span>
                    {subject.code ? `${subject.code} - ` : ""}
                    {subject.name}
                  </span>
                </label>
              ))}
            </div>
            {subjects.length === 0 && (
              <p className="text-xs text-zinc-500">
                No subjects available. Please add subjects first.
              </p>
            )}
          </div>

          {/* Teachers */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Teacher(s) *
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto rounded-md border p-2">
              {availableTeachers.map((teacher) => (
                <label
                  key={teacher.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                    teacherIds.includes(teacher.id)
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={teacherIds.includes(teacher.id)}
                    onChange={() => toggleTeacher(teacher.id)}
                  />
                  <span>
                    {teacher.code} - {teacher.name}
                  </span>
                </label>
              ))}
            </div>
            {teachers.length === 0 && (
              <p className="text-xs text-zinc-500">
                No teachers available. Please add teachers first.
              </p>
            )}
          </div>

          {/* Room */}
          <div>
            <label className="mb-2 block text-sm font-medium">Room/Lab</label>
            <Input
              placeholder="e.g., Lab 9, Room 10"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
          </div>

          {/* Lesson Type */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Lesson Type
            </label>
            <Select
              value={lessonType}
              onValueChange={setLessonType}
              options={[
                { value: "regular", label: "Regular" },
                { value: "practical", label: "Practical" },
                { value: "remedial", label: "Remedial" },
                { value: "revision", label: "Revision" },
                { value: "other", label: "Other" },
              ]}
            />
          </div>

          {/* Group ID (for split classes) */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Group (optional)
            </label>
            <Input
              placeholder="e.g., Group A, Group 1"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-medium">Notes</label>
            <Input
              placeholder="Additional notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                subjectIds.length === 0 ||
                teacherIds.length === 0
              }
            >
              {isSubmitting
                ? "Saving..."
                : initialLesson
                ? "Update"
                : "Add Lesson"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
