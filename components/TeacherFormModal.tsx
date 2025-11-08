"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

type Props = {
  onSubmit: (data: {
    name: string;
    subjects: string[];
    unavailable?: string;
  }) => void;
};

export function TeacherFormModal({ onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState("");
  const [unavailable, setUnavailable] = useState("");

  function handle() {
    onSubmit({
      name,
      subjects: subjects
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => /^[A-Z]{2,3}$/.test(s)),
      unavailable: unavailable || undefined,
    });
    setName("");
    setSubjects("");
    setUnavailable("");
    setOpen(false);
  }

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Add Teacher</Button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-md bg-white p-4 text-black dark:bg-zinc-900 dark:text-white">
            <h3 className="mb-4 text-lg font-medium">Add Teacher</h3>
            <div className="space-y-3">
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
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handle} disabled={!name || !subjects.trim()}>
                  Save
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
