"use client";

import { useState, useEffect, useMemo } from "react";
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
  subjects?: Array<{ id: string; name: string; code?: string }>;
};

type Requirement = {
  id?: string;
  classId: string;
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
    preferredPeriods?: number[];
    avoidPeriods?: number[];
    avoidDays?: string[];
    requiredRoomId?: string;
    lessonType?: string;
  };
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (requirement: Requirement) => Promise<void>;
  initialRequirement?: Requirement;
  classes: Array<{ id: string; name: string; stream?: string }>;
  subjects: Subject[];
  teachers: Teacher[];
  availablePeriods: number;
};

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function LessonRequirementForm({
  open,
  onClose,
  onSubmit,
  initialRequirement,
  classes,
  subjects,
  teachers,
  availablePeriods,
}: Props) {
  const [classId, setClassId] = useState(initialRequirement?.classId || "");
  const [subjectIds, setSubjectIds] = useState<string[]>(
    initialRequirement?.subjectIds || []
  );
  const [isGroupLesson, setIsGroupLesson] = useState(
    initialRequirement?.isGroupLesson || false
  );
  const [groupName, setGroupName] = useState(
    initialRequirement?.groupName || ""
  );
  const [timesPerWeek, setTimesPerWeek] = useState(
    initialRequirement?.timesPerWeek || 1
  );
  const [durationType, setDurationType] = useState<
    "single" | "double" | "mixed" | "custom"
  >(initialRequirement?.durationType || "single");
  const [singlePeriods, setSinglePeriods] = useState(
    initialRequirement?.singlePeriods || 0
  );
  const [doublePeriods, setDoublePeriods] = useState(
    initialRequirement?.doublePeriods || 0
  );
  const [teacherIds, setTeacherIds] = useState<string[]>(
    initialRequirement?.teacherIds || []
  );
  const [balanceType, setBalanceType] = useState<
    "balanced" | "custom" | "flexible"
  >(initialRequirement?.preferences?.balanceType || "balanced");
  const [preferredPeriods, setPreferredPeriods] = useState<number[]>(
    initialRequirement?.preferences?.preferredPeriods || []
  );
  const [avoidDays, setAvoidDays] = useState<string[]>(
    initialRequirement?.preferences?.avoidDays || []
  );
  const [requiredRoomId, setRequiredRoomId] = useState(
    initialRequirement?.preferences?.requiredRoomId || ""
  );
  const [lessonType, setLessonType] = useState(
    initialRequirement?.preferences?.lessonType || "regular"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialRequirement) {
      setClassId(initialRequirement.classId);
      setSubjectIds(initialRequirement.subjectIds);
      setIsGroupLesson(initialRequirement.isGroupLesson);
      setGroupName(initialRequirement.groupName || "");
      setTimesPerWeek(initialRequirement.timesPerWeek);
      setDurationType(initialRequirement.durationType);
      setSinglePeriods(initialRequirement.singlePeriods || 0);
      setDoublePeriods(initialRequirement.doublePeriods || 0);
      setTeacherIds(initialRequirement.teacherIds);
      setBalanceType(initialRequirement.preferences?.balanceType || "balanced");
      setPreferredPeriods(
        initialRequirement.preferences?.preferredPeriods || []
      );
      setAvoidDays(initialRequirement.preferences?.avoidDays || []);
      setRequiredRoomId(initialRequirement.preferences?.requiredRoomId || "");
      setLessonType(initialRequirement.preferences?.lessonType || "regular");
    } else {
      resetForm();
    }
  }, [initialRequirement, open]);

  function resetForm() {
    setClassId("");
    setSubjectIds([]);
    setIsGroupLesson(false);
    setGroupName("");
    setTimesPerWeek(1);
    setDurationType("single");
    setSinglePeriods(0);
    setDoublePeriods(0);
    setTeacherIds([]);
    setBalanceType("balanced");
    setPreferredPeriods([]);
    setAvoidDays([]);
    setRequiredRoomId("");
    setLessonType("regular");
  }

  // Filter teachers by selected subjects
  const availableTeachers = useMemo(() => {
    if (subjectIds.length === 0) return teachers;

    return teachers.filter((teacher) => {
      if (!teacher.subjects || teacher.subjects.length === 0) return false;
      // Check if teacher teaches any of the selected subjects
      return teacher.subjects.some((ts) => subjectIds.includes(ts.id));
    });
  }, [teachers, subjectIds]);

  const selectedClass = useMemo(() => {
    return classes.find((c) => c.id === classId);
  }, [classes, classId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!classId || subjectIds.length === 0 || teacherIds.length === 0) {
      alert(
        "Please select class, at least one subject, and at least one teacher"
      );
      return;
    }

    // Validate duration
    if (durationType === "mixed" || durationType === "custom") {
      if (singlePeriods + doublePeriods * 2 !== timesPerWeek) {
        alert(
          `Total periods must equal times per week. Single periods: ${singlePeriods}, Double periods: ${
            doublePeriods * 2
          }, Total needed: ${timesPerWeek}`
        );
        return;
      }
    }

    // For group lessons, need one teacher per subject
    if (isGroupLesson && teacherIds.length !== subjectIds.length) {
      alert("Group lessons require one teacher per subject");
      return;
    }

    setIsSubmitting(true);
    try {
      const displayName = selectedClass?.stream
        ? `${selectedClass.name} (${selectedClass.stream})`
        : selectedClass?.name || "";

      await onSubmit({
        id: initialRequirement?.id,
        classId,
        subjectIds,
        isGroupLesson,
        groupName: isGroupLesson ? groupName : undefined,
        timesPerWeek,
        durationType,
        singlePeriods:
          durationType === "mixed" || durationType === "custom"
            ? singlePeriods
            : undefined,
        doublePeriods:
          durationType === "mixed" || durationType === "custom"
            ? doublePeriods
            : undefined,
        teacherIds,
        preferences: {
          balanceType,
          preferredPeriods:
            preferredPeriods.length > 0 ? preferredPeriods : undefined,
          avoidDays: avoidDays.length > 0 ? avoidDays : undefined,
          requiredRoomId: requiredRoomId || undefined,
          lessonType: lessonType || undefined,
        },
      });
      resetForm();
      onClose();
    } catch (error) {
      console.error("Failed to save requirement:", error);
      alert("Failed to save requirement");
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
    // Clear teachers when subjects change
    setTeacherIds([]);
  };

  const toggleTeacher = (teacherId: string) => {
    setTeacherIds((prev) =>
      prev.includes(teacherId)
        ? prev.filter((id) => id !== teacherId)
        : [...prev, teacherId]
    );
  };

  const toggleDay = (day: string) => {
    setAvoidDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const togglePeriod = (period: number) => {
    setPreferredPeriods((prev) =>
      prev.includes(period)
        ? prev.filter((p) => p !== period)
        : [...prev, period].sort()
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-md bg-white p-6 text-black dark:bg-zinc-900 dark:text-white">
        <h3 className="mb-4 text-lg font-medium">
          {initialRequirement ? "Edit Requirement" : "Add Lesson Requirement"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Class Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium">Class *</label>
            <Select
              value={classId}
              onValueChange={setClassId}
              options={[
                { value: "", label: "Select class..." },
                ...classes.map((c) => {
                  const label = c.stream ? `${c.name} (${c.stream})` : c.name;
                  return { value: c.id, label };
                }),
              ]}
            />
          </div>

          {/* Subject Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Subject(s) *
            </label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto rounded-md border p-3">
              {subjects.map((subject) => (
                <label
                  key={subject.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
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
              <p className="text-xs text-zinc-500 mt-2">
                No subjects available. Please add subjects first.
              </p>
            )}
          </div>

          {/* Group Lesson */}
          <div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isGroupLesson}
                onChange={(e) => {
                  setIsGroupLesson(e.target.checked);
                  if (!e.target.checked) setGroupName("");
                }}
              />
              This is a group lesson (multiple subjects at same time)
            </label>
            {isGroupLesson && (
              <div className="mt-2">
                <Input
                  placeholder="Group name (e.g., STEM, Arts)"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
                <p className="text-xs text-zinc-500 mt-1">
                  Group lessons require one teacher per subject
                </p>
              </div>
            )}
          </div>

          {/* Frequency & Duration */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Times per Week *
              </label>
              <Input
                type="number"
                min={1}
                max={20}
                value={timesPerWeek}
                onChange={(e) => setTimesPerWeek(parseInt(e.target.value) || 1)}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">
                Duration Type *
              </label>
              <Select
                value={durationType}
                onValueChange={(v) =>
                  setDurationType(v as "single" | "double" | "mixed" | "custom")
                }
                options={[
                  { value: "single", label: "Single Periods Only" },
                  { value: "double", label: "Double Periods Only" },
                  { value: "mixed", label: "Mixed (Specify)" },
                  { value: "custom", label: "Custom" },
                ]}
              />
            </div>
          </div>

          {(durationType === "mixed" || durationType === "custom") && (
            <div className="grid gap-4 sm:grid-cols-2 rounded-md border p-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Single Periods
                </label>
                <Input
                  type="number"
                  min={0}
                  value={singlePeriods}
                  onChange={(e) =>
                    setSinglePeriods(parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Double Periods
                </label>
                <Input
                  type="number"
                  min={0}
                  value={doublePeriods}
                  onChange={(e) =>
                    setDoublePeriods(parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="sm:col-span-2 text-xs text-zinc-500">
                Total: {singlePeriods + doublePeriods * 2} periods (should equal
                {timesPerWeek})
              </div>
            </div>
          )}

          {/* Teacher Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Teacher(s) * {isGroupLesson && "(One per subject)"}
            </label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto rounded-md border p-3">
              {availableTeachers.length > 0 ? (
                availableTeachers.map((teacher) => (
                  <label
                    key={teacher.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                      teacherIds.includes(teacher.id)
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={teacherIds.includes(teacher.id)}
                      onChange={() => toggleTeacher(teacher.id)}
                      disabled={
                        isGroupLesson &&
                        teacherIds.length >= subjectIds.length &&
                        !teacherIds.includes(teacher.id)
                      }
                    />
                    <span>
                      {teacher.code} - {teacher.name}
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-xs text-zinc-500">
                  {subjectIds.length === 0
                    ? "Select subjects first to see available teachers"
                    : "No teachers available for selected subjects"}
                </p>
              )}
            </div>
          </div>

          {/* Scheduling Preferences */}
          <div className="rounded-md border p-4 space-y-4">
            <h4 className="font-medium">Scheduling Preferences</h4>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Balance Type
              </label>
              <Select
                value={balanceType}
                onValueChange={(v) =>
                  setBalanceType(v as "balanced" | "custom" | "flexible")
                }
                options={[
                  { value: "balanced", label: "Balanced (spread evenly)" },
                  { value: "flexible", label: "Flexible (any distribution)" },
                  { value: "custom", label: "Custom (specify pattern)" },
                ]}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Preferred Periods (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: availablePeriods }, (_, i) => i + 1).map(
                  (period) => (
                    <label
                      key={period}
                      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${
                        preferredPeriods.includes(period)
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={preferredPeriods.includes(period)}
                        onChange={() => togglePeriod(period)}
                      />
                      <span>P{period}</span>
                    </label>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Avoid Days (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <label
                    key={day}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${
                      avoidDays.includes(day)
                        ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                        : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={avoidDays.includes(day)}
                      onChange={() => toggleDay(day)}
                    />
                    <span>{day}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Required Room (optional)
                </label>
                <Input
                  placeholder="e.g., Lab 9"
                  value={requiredRoomId}
                  onChange={(e) => setRequiredRoomId(e.target.value)}
                />
              </div>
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
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                !classId ||
                subjectIds.length === 0 ||
                teacherIds.length === 0
              }
            >
              {isSubmitting
                ? "Saving..."
                : initialRequirement
                ? "Update"
                : "Add Requirement"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
