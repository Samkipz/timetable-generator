# Lessons Automation - Brainstorming Document

## Current vs Proposed Approach

### **Current Implementation (Manual)**

- User clicks each cell
- Manually assigns day + period
- Very tedious for full timetable
- No optimization
- User must think about conflicts

### **Proposed Approach (Automated)**

- User specifies **requirements/constraints**
- System **generates** timetable automatically
- User can **edit/refine** the generated timetable
- Much faster and smarter

---

## Information to Gather from User

### **1. Core Lesson Requirements** (Required)

#### **Subject Selection**

- Select subject(s) from subject table
- Support for combined subjects (e.g., BIO + PHY for STEM group)

#### **Frequency & Duration**

- **Times per week**: How many times should this lesson occur?
  - Options: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10+ (or custom number)
- **Duration type**:
  - Single periods only
  - Double periods only
  - Mixed (specify: X single + Y double)
  - Custom (e.g., 3 single + 1 double = 5 periods total)

#### **Teacher Assignment**

- **Filter by subject**: Only show teachers who teach this subject
- **Select teacher(s)**:
  - Single teacher
  - Multiple teachers (for team teaching)
  - "Any available" (system picks)
- **Teacher preferences**:
  - Preferred periods (morning/afternoon)
  - Avoid certain days
  - Maximum periods per day

#### **Class Assignment**

- Which class(es) this lesson is for
- Support for multiple classes (same lesson, different times)

### **2. Group Lessons** (Optional but Important)

#### **What is a Group Lesson?**

- Multiple subjects taught **at the same time**
- Example: STEM group = BIO + PHY + CHEM all at Period 3 on Monday
- Different teachers for each subject
- Same students (class is split into groups)

#### **Group Lesson Configuration:**

- Checkbox: "This is a group lesson"
- If checked:
  - Add multiple subjects (BIO, PHY, CHEM)
  - Assign teacher for each subject
  - All subjects must be scheduled at same time
  - Class is split into groups (Group A, Group B, etc.)

#### **Group Structure:**

```
Group Lesson: STEM
├── Subject: Biology → Teacher: T5
├── Subject: Physics → Teacher: T8
└── Subject: Chemistry → Teacher: T12
All scheduled at same time, different groups of students
```

### **3. Scheduling Preferences** (Optional)

#### **Balance Distribution**

- **Balanced**: Spread evenly across available days
  - Example: 5 times/week → 1 per day (Mon-Fri)
  - Example: 3 times/week → Distribute evenly
- **Custom**: User specifies exact pattern
  - Example: "2 on Monday, 1 on Wednesday, 2 on Friday"
  - Or: "3 single periods + 1 double period"

#### **Time Preferences**

- **Preferred periods**: Morning (P1-P4) or Afternoon (P5-P8)
- **Avoid periods**: User can exclude certain periods
- **Avoid days**: User can exclude certain days
- **Consecutive periods**: Prefer consecutive or spread out?

#### **Constraints**

- **No gaps**: Prefer periods without breaks between them
- **Fixed time**: Must be at specific time (e.g., always Period 1)
- **Flexible**: Any time is fine

### **4. Advanced Options** (Optional)

#### **Room Requirements**

- **Required room**: Must use specific room (e.g., Lab 9)
- **Room type**: Lab, Classroom, Computer Lab, etc.
- **Any room**: No preference

#### **Lesson Type**

- Regular
- Practical (requires lab)
- Remedial
- Revision
- Other

#### **Notes**

- Additional requirements or notes

---

## Data Structure for Lesson Requirements

```typescript
type LessonRequirement = {
  id: string;
  classId: string;
  className: string;

  // Subjects
  subjectIds: string[]; // Can be multiple for group lessons
  isGroupLesson: boolean;
  groupName?: string; // e.g., "STEM", "Arts"

  // Frequency & Duration
  timesPerWeek: number;
  durationType: "single" | "double" | "mixed" | "custom";
  singlePeriods?: number; // For mixed/custom
  doublePeriods?: number; // For mixed/custom

  // Teachers
  teacherIds: string[]; // One per subject if group lesson
  teacherPreferences?: {
    preferredPeriods?: number[];
    avoidDays?: string[];
    maxPeriodsPerDay?: number;
  };

  // Scheduling preferences
  balanceType: "balanced" | "custom" | "flexible";
  customPattern?: {
    day: string;
    periods: number[];
    duration: "single" | "double";
  }[];

  // Time preferences
  preferredPeriods?: number[]; // e.g., [1, 2, 3, 4] for morning
  avoidPeriods?: number[];
  avoidDays?: string[];
  preferConsecutive?: boolean;

  // Room
  requiredRoomId?: string;
  roomType?: string;

  // Other
  lessonType?: string;
  notes?: string;
};
```

---

## Timetable Generation Approaches

### **Option 1: Constraint Satisfaction Algorithm** ⭐ (Recommended)

#### **How it works:**

1. Collect all lesson requirements
2. Build constraint graph:
   - Teacher availability
   - Room availability
   - Class availability
   - Period preferences
   - Balance requirements
3. Use backtracking/constraint propagation to find valid schedule
4. Optimize for balance and preferences

#### **Pros:**

- ✅ Deterministic and reliable
- ✅ Guarantees valid solution (if one exists)
- ✅ Fast (for typical school sizes)
- ✅ Can handle complex constraints
- ✅ No API costs
- ✅ Works offline

#### **Cons:**

- ⚠️ May not find solution if constraints too tight
- ⚠️ May need manual adjustment
- ⚠️ Requires algorithm implementation

#### **Algorithm Steps:**

```
1. Sort lessons by priority (most constrained first)
2. For each lesson:
   a. Find all valid time slots
   b. Filter by teacher availability
   c. Filter by room availability
   d. Filter by preferences
   e. Select best slot (balance, preferences)
   f. If no slot, backtrack
3. Optimize for balance
4. Return schedule
```

### **Option 2: LLM-Based Generation**

#### **How it works:**

1. Collect all lesson requirements
2. Send to LLM (GPT-4, Claude, etc.) with prompt:
   - "Generate a timetable with these constraints..."
3. Parse LLM response
4. Validate and allow editing

#### **Pros:**

- ✅ Can handle complex, fuzzy requirements
- ✅ Can explain reasoning
- ✅ May find creative solutions

#### **Cons:**

- ❌ Not deterministic (different results each time)
- ❌ May violate constraints
- ❌ Requires API calls (cost, latency)
- ❌ Needs validation anyway
- ❌ May not find solution
- ❌ Hard to debug

#### **Verdict:** Not recommended for core generation, but could be useful for suggestions/optimization

### **Option 3: Hybrid Approach** ⭐⭐ (Best)

#### **How it works:**

1. **Primary**: Use constraint satisfaction algorithm
2. **Fallback**: If algorithm fails, use LLM for suggestions
3. **Optimization**: Use LLM to suggest improvements
4. **Always**: Allow manual editing

#### **Pros:**

- ✅ Reliable primary method
- ✅ Creative fallback
- ✅ Best of both worlds

#### **Cons:**

- ⚠️ More complex to implement

---

## Recommended Approach: Constraint Satisfaction Algorithm

### **Why:**

1. **Reliability**: Always finds valid solution if one exists
2. **Speed**: Fast enough for real-time generation
3. **Deterministic**: Same input = same output (easier to debug)
4. **No dependencies**: Works without external APIs
5. **Industry standard**: Used by most timetable software

### **Algorithm Type:**

- **Backtracking with constraint propagation**
- **Heuristic search** (prioritize most constrained lessons first)
- **Local search** for optimization (balance, preferences)

---

## UI Flow

### **Step 1: Add Lesson Requirements**

```
┌─────────────────────────────────────────────────┐
│  Add Lesson Requirement                        │
├─────────────────────────────────────────────────┤
│  Class: [Form 2 ▼]                             │
│                                                  │
│  Subject(s):                                    │
│  ☑ Mathematics                                  │
│  ☐ Physics                                      │
│  ☐ Chemistry                                    │
│  [+ Add Subject]                                │
│                                                  │
│  ☐ This is a group lesson                       │
│  (If checked, show teacher per subject)        │
│                                                  │
│  Frequency:                                      │
│  Times per week: [5 ▼]                          │
│  Duration: ○ Single  ● Double  ○ Mixed          │
│  (If Mixed: Single: [3] Double: [1])           │
│                                                  │
│  Teacher(s):                                    │
│  (Filtered by selected subjects)                │
│  ☑ Teacher 5 - John Doe                         │
│  ☐ Teacher 8 - Jane Smith                       │
│                                                  │
│  Scheduling:                                    │
│  Balance: ○ Balanced  ● Custom  ○ Flexible     │
│  (If Custom: show day/period selector)         │
│                                                  │
│  Preferences:                                   │
│  Preferred periods: [1-4] (Morning)            │
│  Avoid days: [Saturday]                        │
│                                                  │
│  Room: [Lab 9 ▼] (optional)                    │
│                                                  │
│  [Save Requirement] [Cancel]                   │
└─────────────────────────────────────────────────┘
```

### **Step 2: Review Requirements**

```
┌─────────────────────────────────────────────────┐
│  Lesson Requirements                            │
├─────────────────────────────────────────────────┤
│  Form 2                                         │
│  ┌───────────────────────────────────────────┐ │
│  │ Math | 5x/week | Single | T5 | Balanced   │ │
│  │ [Edit] [Delete]                           │ │
│  └───────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────┐ │
│  │ ENG | 4x/week | Mixed | T6 | Custom      │ │
│  │ [Edit] [Delete]                           │ │
│  └───────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────┐ │
│  │ STEM Group (BIO+PHY) | 3x/week | T5,T8  │ │
│  │ [Edit] [Delete]                           │ │
│  └───────────────────────────────────────────┘ │
│                                                  │
│  [Add Requirement] [Generate Timetable]          │
└─────────────────────────────────────────────────┘
```

### **Step 3: Generate Timetable**

```
┌─────────────────────────────────────────────────┐
│  Generating Timetable...                        │
│  [Progress bar]                                 │
│  • Assigning Math lessons...                   │
│  • Assigning English lessons...                 │
│  • Optimizing balance...                        │
│                                                  │
│  [Cancel]                                       │
└─────────────────────────────────────────────────┘
```

### **Step 4: Review Generated Timetable**

```
┌─────────────────────────────────────────────────┐
│  Generated Timetable                            │
│  [Visual Grid - same as current]                │
│                                                  │
│  ⚠️ 2 conflicts detected                        │
│  • Teacher 5 has conflict on Monday P3          │
│  • Room Lab 9 double-booked on Tuesday P2       │
│                                                  │
│  [Regenerate] [Edit Manually] [Accept]          │
└─────────────────────────────────────────────────┘
```

### **Step 5: Edit Mode** (Same as current grid)

- Click cells to edit
- Drag and drop (future)
- Visual conflict indicators
- Save changes

---

## Implementation Plan

### **Phase 1: Requirements Collection** (Current Priority)

1. Create `LessonRequirementForm` component
2. Update data model to store requirements
3. Build requirements list UI
4. Support group lessons

### **Phase 2: Basic Algorithm**

1. Implement constraint satisfaction algorithm
2. Basic backtracking
3. Teacher/class/room conflict checking
4. Simple balance optimization

### **Phase 3: Advanced Features**

1. Preference handling
2. Better balance algorithms
3. Optimization heuristics
4. Conflict resolution suggestions

### **Phase 4: Editing & Refinement**

1. Keep current grid for editing
2. Allow manual adjustments
3. Re-validate after edits
4. Save final timetable

---

## Database Schema for Requirements

```typescript
// New table: lesson_requirements
export const lessonRequirements = pgTable("lesson_requirements", {
  id: uuid("id").primaryKey().defaultRandom(),
  timetableId: uuid("timetable_id").notNull(),
  classId: uuid("class_id").notNull(),
  className: varchar("class_name", { length: 255 }).notNull(),

  // Subjects
  subjectIds: jsonb("subject_ids").$type<string[]>().notNull(),
  isGroupLesson: boolean("is_group_lesson").default(false).notNull(),
  groupName: varchar("group_name", { length: 64 }),

  // Frequency
  timesPerWeek: integer("times_per_week").notNull(),
  durationType: varchar("duration_type", { length: 20 }).notNull(),
  singlePeriods: integer("single_periods"),
  doublePeriods: integer("double_periods"),

  // Teachers (one per subject if group lesson)
  teacherIds: jsonb("teacher_ids").$type<string[]>().notNull(),

  // Preferences (JSONB for flexibility)
  preferences: jsonb("preferences").$type<{
    balanceType: "balanced" | "custom" | "flexible";
    preferredPeriods?: number[];
    avoidPeriods?: number[];
    avoidDays?: string[];
    requiredRoomId?: string;
    lessonType?: string;
  }>(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
```

---

## Algorithm Pseudocode

```javascript
function generateTimetable(requirements, bellSchedule, teachers, rooms) {
  // 1. Sort by priority (most constrained first)
  const sorted = requirements.sort((a, b) => {
    // More constraints = higher priority
    return getConstraintCount(b) - getConstraintCount(a);
  });

  // 2. Initialize schedule
  const schedule = new Map(); // day -> period -> lesson

  // 3. Try to assign each requirement
  for (const req of sorted) {
    const validSlots = findValidSlots(req, schedule, bellSchedule);

    if (validSlots.length === 0) {
      // No valid slots - backtrack or mark as conflict
      return { success: false, conflicts: [req] };
    }

    // Select best slot based on preferences
    const bestSlot = selectBestSlot(req, validSlots);
    assignLesson(req, bestSlot, schedule);
  }

  // 4. Optimize for balance
  optimizeBalance(schedule, requirements);

  // 5. Convert to lessons format
  return convertToLessons(schedule);
}

function findValidSlots(req, schedule, bellSchedule) {
  const slots = [];

  for (const day of bellSchedule.days) {
    for (const period of bellSchedule.periods) {
      // Check constraints
      if (isValidSlot(req, day, period, schedule)) {
        slots.push({ day, period });
      }
    }
  }

  return slots;
}

function isValidSlot(req, day, period, schedule) {
  // Check teacher availability
  if (!isTeacherAvailable(req.teacherIds, day, period, schedule)) {
    return false;
  }

  // Check class availability
  if (!isClassAvailable(req.classId, day, period, schedule)) {
    return false;
  }

  // Check room availability
  if (req.preferences.requiredRoomId) {
    if (
      !isRoomAvailable(req.preferences.requiredRoomId, day, period, schedule)
    ) {
      return false;
    }
  }

  // Check preferences
  if (req.preferences.avoidDays?.includes(day)) {
    return false;
  }

  if (req.preferences.avoidPeriods?.includes(period)) {
    return false;
  }

  return true;
}
```

---

## Questions to Resolve

1. **Group Lessons Structure:**

   - Should each subject in a group have its own requirement?
   - Or one requirement with multiple subjects?
   - **Recommendation**: One requirement with multiple subjects + teachers

2. **Balance Algorithm:**

   - How strict should "balanced" be?
   - Allow 1-2 period difference?
   - **Recommendation**: Allow ±1 period difference

3. **Conflict Resolution:**

   - Auto-resolve or always ask user?
   - **Recommendation**: Try auto-resolve, show conflicts, allow manual fix

4. **Generation Time:**

   - Real-time or background job?
   - **Recommendation**: Real-time for small schools, background for large

5. **Editing After Generation:**
   - Keep current grid interface?
   - **Recommendation**: Yes, keep it for fine-tuning

---

## Recommended Next Steps

1. **Create Requirements Form** - Replace current manual entry
2. **Implement Basic Algorithm** - Start simple, iterate
3. **Keep Grid for Editing** - Best of both worlds
4. **Add Conflict Detection** - Show issues clearly
5. **Optimize Later** - Get basic version working first

---

## Summary

**Your approach is correct!** The system should:

1. ✅ Collect requirements (not manual assignments)
2. ✅ Generate timetable automatically
3. ✅ Allow editing/refinement
4. ✅ Handle group lessons
5. ✅ Support balance preferences

**Recommended Tech Stack:**

- Constraint satisfaction algorithm (not LLM for core)
- LLM optional for suggestions/optimization
- Keep current grid for editing
- Store requirements separately from generated lessons

This is a much better UX and matches how timetable software actually works!
