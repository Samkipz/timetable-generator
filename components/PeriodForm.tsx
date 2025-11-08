"use client";

import { Input } from "./ui/input";

type Props = {
  value: { name: string; start: string; end: string };
  onChange: (next: { name: string; start: string; end: string }) => void;
};

export function PeriodForm({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-40">
        <label className="mb-1 block text-xs font-medium">Period Name</label>
        <Input
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Start</label>
        <Input
          type="time"
          value={value.start}
          onChange={(e) => onChange({ ...value, start: e.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">End</label>
        <Input
          type="time"
          value={value.end}
          onChange={(e) => onChange({ ...value, end: e.target.value })}
        />
      </div>
    </div>
  );
}
