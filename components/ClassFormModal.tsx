"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

type Props = {
  onSubmit: (data: {
    name: string;
    stream?: string;
    numStudents?: number;
  }) => void;
};

export function ClassFormModal({ onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [stream, setStream] = useState("");
  const [numStudents, setNumStudents] = useState("");

  function handle() {
    onSubmit({
      name,
      stream: stream || undefined,
      numStudents: numStudents ? Number(numStudents) : undefined,
    });
    setName("");
    setStream("");
    setNumStudents("");
    setOpen(false);
  }

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Add Class</Button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-md bg-white p-4 text-black dark:bg-zinc-900 dark:text-white">
            <h3 className="mb-4 text-lg font-medium">Add Class</h3>
            <div className="space-y-3">
              <Input
                placeholder="Class Name"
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
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handle} disabled={!name}>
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
