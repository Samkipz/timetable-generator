// Timetable Generation Algorithm
// Uses constraint satisfaction with backtracking

type TimeSlot = {
  day: string;
  period: number;
  isDouble?: boolean; // If true, this is the start of a double period
};

type Schedule = Map<string, Map<number, any>>; // day -> period -> lesson

type Requirement = {
  id: string;
  classId: string;
  className: string;
  subjectIds: string[];
  isGroupLesson: boolean;
  teacherIds: string[];
  timesPerWeek: number;
  durationType: "single" | "double" | "mixed" | "custom";
  singlePeriods?: number;
  doublePeriods?: number;
  preferences: {
    balanceType?: "balanced" | "custom" | "flexible";
    preferredPeriods?: number[];
    avoidPeriods?: number[];
    avoidDays?: string[];
    requiredRoomId?: string;
    lessonType?: string;
  };
};

type BellSchedule = {
  groups: Array<{
    days: string[];
    blocks: Array<{
      type: "period" | "break";
      name: string;
    }>;
  }>;
};

type ExistingLesson = {
  day: string;
  periodStart: number;
  periodEnd: number;
  teacherIds: string[];
  classId: string;
  roomId?: string;
};

export function generateTimetable(
  requirements: Requirement[],
  bellSchedule: BellSchedule,
  existingLessons: ExistingLesson[] = []
): { lessons: any[]; conflicts: string[] } {
  const conflicts: string[] = [];
  const lessons: any[] = [];
  
  // Get available days and periods
  const availableDays = bellSchedule.groups[0]?.days || [];
  const periods = bellSchedule.groups[0]?.blocks
    .map((b, idx) => ({ number: idx + 1, block: b }))
    .filter((p) => p.block.type === "period")
    .map((p) => p.number);

  // Build schedule map from existing lessons
  const schedule: Schedule = new Map();
  existingLessons.forEach((lesson) => {
    if (!schedule.has(lesson.day)) {
      schedule.set(lesson.day, new Map());
    }
    const daySchedule = schedule.get(lesson.day)!;
    for (let p = lesson.periodStart; p <= lesson.periodEnd; p++) {
      daySchedule.set(p, lesson);
    }
  });

  // Sort requirements by priority (most constrained first)
  const sortedRequirements = [...requirements].sort((a, b) => {
    const aConstraints = getConstraintCount(a);
    const bConstraints = getConstraintCount(b);
    return bConstraints - aConstraints;
  });

  // Try to assign each requirement
  for (const req of sortedRequirements) {
    const assigned = assignRequirement(req, schedule, availableDays, periods);
    if (assigned.length > 0) {
      lessons.push(...assigned);
    } else {
      conflicts.push(
        `Could not assign ${req.className} - ${req.subjectIds.join("+")}`
      );
    }
  }

  return { lessons, conflicts };
}

function getConstraintCount(req: Requirement): number {
  let count = 0;
  
  // More subjects = more constrained
  count += req.subjectIds.length;
  
  // More teachers = more constrained
  count += req.teacherIds.length;
  
  // Preferences add constraints
  if (req.preferences.preferredPeriods) count += 1;
  if (req.preferences.avoidDays) count += req.preferences.avoidDays.length;
  if (req.preferences.avoidPeriods) count += req.preferences.avoidPeriods.length;
  if (req.preferences.requiredRoomId) count += 2;
  
  // Group lessons are more constrained
  if (req.isGroupLesson) count += 3;
  
  return count;
}

function assignRequirement(
  req: Requirement,
  schedule: Schedule,
  availableDays: string[],
  periods: number[]
): any[] {
  const lessons: any[] = [];
  const neededPeriods = calculateNeededPeriods(req);
  const validSlots = findValidSlots(req, schedule, availableDays, periods);
  
  if (validSlots.length < neededPeriods.length) {
    return []; // Not enough valid slots
  }

  // Sort slots by preference score
  validSlots.sort((a, b) => {
    const scoreA = calculateSlotScore(req, a);
    const scoreB = calculateSlotScore(req, b);
    return scoreB - scoreA; // Higher score = better
  });

  // Try to assign periods based on balance type
  const assignments = assignWithBalance(
    req,
    neededPeriods,
    validSlots,
    schedule,
    availableDays
  );

  // Create lesson objects
  for (const assignment of assignments) {
    const lesson = {
      requirementId: req.id,
      classId: req.classId,
      className: req.className,
      day: assignment.day,
      periodStart: assignment.period,
      periodEnd: assignment.isDouble
        ? assignment.period + 1
        : assignment.period,
      subjectIds: req.subjectIds,
      teacherIds: req.teacherIds,
      roomId: req.preferences.requiredRoomId,
      lessonType: req.preferences.lessonType || "regular",
    };
    lessons.push(lesson);

    // Mark slots as used
    if (!schedule.has(assignment.day)) {
      schedule.set(assignment.day, new Map());
    }
    const daySchedule = schedule.get(assignment.day)!;
    daySchedule.set(assignment.period, lesson);
    if (assignment.isDouble) {
      daySchedule.set(assignment.period + 1, lesson);
    }
  }

  return lessons;
}

function calculateNeededPeriods(req: Requirement): Array<{
  isDouble: boolean;
}> {
  const periods: Array<{ isDouble: boolean }> = [];

  switch (req.durationType) {
    case "single":
      for (let i = 0; i < req.timesPerWeek; i++) {
        periods.push({ isDouble: false });
      }
      break;
    case "double":
      for (let i = 0; i < req.timesPerWeek; i++) {
        periods.push({ isDouble: true });
      }
      break;
    case "mixed":
    case "custom":
      for (let i = 0; i < (req.singlePeriods || 0); i++) {
        periods.push({ isDouble: false });
      }
      for (let i = 0; i < (req.doublePeriods || 0); i++) {
        periods.push({ isDouble: true });
      }
      break;
  }

  return periods;
}

function findValidSlots(
  req: Requirement,
  schedule: Schedule,
  availableDays: string[],
  periods: number[]
): TimeSlot[] {
  const slots: TimeSlot[] = [];

  for (const day of availableDays) {
    // Skip if day is avoided
    if (req.preferences.avoidDays?.includes(day)) continue;

    for (const period of periods) {
      // Skip if period is avoided
      if (req.preferences.avoidPeriods?.includes(period)) continue;

      // Check if slot is available
      if (isSlotAvailable(req, day, period, schedule, periods)) {
        slots.push({ day, period, isDouble: false });
      }

      // Check if double period is available
      if (
        period < periods.length &&
        isSlotAvailable(req, day, period, schedule, periods, true)
      ) {
        slots.push({ day, period, isDouble: true });
      }
    }
  }

  return slots;
}

function isSlotAvailable(
  req: Requirement,
  day: string,
  period: number,
  schedule: Schedule,
  periods: number[],
  isDouble: boolean = false
): boolean {
  const daySchedule = schedule.get(day);
  
  // Check if period is taken
  if (daySchedule?.has(period)) {
    const existingLesson = daySchedule.get(period);
    // Check teacher conflicts
    if (existingLesson) {
      const existingTeacherIds = existingLesson.teacherIds || [];
      const hasConflict = req.teacherIds.some((tid) =>
        existingTeacherIds.includes(tid)
      );
      if (hasConflict) return false;
      
      // Check class conflicts (same class can't have two lessons at same time)
      if (existingLesson.classId === req.classId) {
        return false;
      }
    }
    return false;
  }

  // For double periods, check next period too
  if (isDouble) {
    if (period >= periods.length) return false;
    if (daySchedule?.has(period + 1)) {
      const existingLesson = daySchedule.get(period + 1);
      if (existingLesson) {
        const existingTeacherIds = existingLesson.teacherIds || [];
        const hasConflict = req.teacherIds.some((tid) =>
          existingTeacherIds.includes(tid)
        );
        if (hasConflict) return false;
        
        if (existingLesson.classId === req.classId) {
          return false;
        }
      }
      return false;
    }
  }

  return true;
}

function calculateSlotScore(req: Requirement, slot: TimeSlot): number {
  let score = 100; // Base score

  // Preferred periods get bonus
  if (req.preferences.preferredPeriods?.includes(slot.period)) {
    score += 20;
  }

  // Avoided periods get penalty (shouldn't happen if filtered, but just in case)
  if (req.preferences.avoidPeriods?.includes(slot.period)) {
    score -= 50;
  }

  // Balance: prefer spreading across days
  // This is handled in assignWithBalance

  return score;
}

function assignWithBalance(
  req: Requirement,
  neededPeriods: Array<{ isDouble: boolean }>,
  validSlots: TimeSlot[],
  schedule: Schedule,
  availableDays: string[]
): TimeSlot[] {
  const assignments: TimeSlot[] = [];
  const usedSlots = new Set<string>();

  // Group slots by day for balance
  const slotsByDay: Record<string, TimeSlot[]> = {};
  for (const slot of validSlots) {
    if (!slotsByDay[slot.day]) {
      slotsByDay[slot.day] = [];
    }
    slotsByDay[slot.day].push(slot);
  }

  if (req.preferences.balanceType === "balanced") {
    // Try to distribute evenly across days
    const days = Object.keys(slotsByDay);
    const periodsPerDay = Math.ceil(neededPeriods.length / days.length);

    for (const period of neededPeriods) {
      // Find day with fewest assignments so far
      let bestDay = days[0];
      let minAssignments = Infinity;

      for (const day of days) {
        const dayAssignments = assignments.filter((a) => a.day === day).length;
        if (dayAssignments < minAssignments && dayAssignments < periodsPerDay) {
          minAssignments = dayAssignments;
          bestDay = day;
        }
      }

      // Find best slot in that day
      const daySlots = slotsByDay[bestDay] || [];
      const slot = daySlots.find(
        (s) =>
          s.isDouble === period.isDouble &&
          !usedSlots.has(`${s.day}-${s.period}`)
      );

      if (slot) {
        assignments.push(slot);
        usedSlots.add(`${slot.day}-${slot.period}`);
        if (slot.isDouble) {
          usedSlots.add(`${slot.day}-${slot.period + 1}`);
        }
      } else {
        // Fallback: use any available slot
        const fallbackSlot = validSlots.find(
          (s) =>
            s.isDouble === period.isDouble &&
            !usedSlots.has(`${s.day}-${s.period}`)
        );
        if (fallbackSlot) {
          assignments.push(fallbackSlot);
          usedSlots.add(`${fallbackSlot.day}-${fallbackSlot.period}`);
          if (fallbackSlot.isDouble) {
            usedSlots.add(`${fallbackSlot.day}-${fallbackSlot.period + 1}`);
          }
        }
      }
    }
  } else {
    // Flexible: just assign first available slots
    for (const period of neededPeriods) {
      const slot = validSlots.find(
        (s) =>
          s.isDouble === period.isDouble &&
          !usedSlots.has(`${s.day}-${s.period}`)
      );
      if (slot) {
        assignments.push(slot);
        usedSlots.add(`${slot.day}-${slot.period}`);
        if (slot.isDouble) {
          usedSlots.add(`${slot.day}-${slot.period + 1}`);
        }
      }
    }
  }

  return assignments;
}

