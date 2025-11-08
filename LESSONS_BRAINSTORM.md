# Lessons Step - Brainstorming Document

## Analysis of Real-World Timetables

Based on the provided timetables, here's what we observe:

### 1. **Regular Weekly Timetables (Forms 2, 3, 4)**

- **Structure**: Grid with Days (Mo-Fr) × Periods (1-10)
- **Time Slots**: Fixed periods with specific times (8:00-8:40, 8:40-9:20, etc.)
- **Breaks**: Short Break (9:20-9:30), Tea Break (10:50-11:10), Lunch (13:10-14:00)
- **Cell Content**: Subject code/name + Teacher number(s)
- **Special Cases**:
  - Double periods (merged cells, e.g., Monday P3-P4 for ENG)
  - Combined subjects (e.g., "GEO/HIST", "PHY ENG")
  - Multiple teachers (e.g., "7/11/3", "5/8")
  - Empty slots

### 2. **Saturday Remedial Timetable**

- **Different Structure**: Fewer periods, different times
- **Time Slots**: 8:20-9:40 AM, 9:50-11:10 AM, 2:00-4:00 PM (Science Practical)
- **Special Activities**: "POST MOCK", "Science Practical"
- **Same Format**: Subject + Teacher number(s)

### 3. **Evening/Morning Timetable**

- **Two Slots**: 6:30 AM - 7:30 AM, 6:30 PM - 7:30 PM
- **Same Format**: Subject + Teacher number(s)

### 4. **Form Streams**

- Forms can have streams (e.g., "FORM 4 WEST", "FORM 4 EAST")
- Same structure, different schedules

---

## Required Details to Capture

### **Core Required Fields** (Always Present)

1. **Class/Form** ✅ (Already captured)

   - **Why**: Every lesson is for a specific class
   - **Current**: `classId`, `className`, `classStream`

2. **Subject** ⚠️ (Partially captured)

   - **Why**: Core of every lesson - what is being taught
   - **Current**: Only in groups, not at lesson level
   - **Needs**: Should be at the lesson level, use subject table
   - **Special Cases**: Combined subjects (GEO/HIST) - allow multiple subjects

3. **Teacher(s)** ⚠️ (Partially captured)

   - **Why**: Every lesson has a teacher (or multiple teachers)
   - **Current**: Only in groups when split
   - **Needs**: Required at lesson level, allow multiple teachers
   - **Observation**: Numbers like "7/11/3" suggest multiple teachers

4. **Day of Week** ❌ (Missing)

   - **Why**: Lessons are scheduled on specific days
   - **Current**: Not captured - only "times per week"
   - **Needs**: Explicit day selection (Monday, Tuesday, etc.)

5. **Period/Time Slot** ❌ (Missing)

   - **Why**: Lessons occur at specific times
   - **Current**: Not captured - only "duration" (single/double)
   - **Needs**:
     - Select specific period(s) from bell schedule
     - Support single and double periods
     - Handle different timetable types (regular, remedial, evening)

6. **Duration** ⚠️ (Partially captured)
   - **Why**: Single vs double periods
   - **Current**: Captured as "single" or "double"
   - **Needs**: Should be derived from period selection (1 period = single, 2+ consecutive = double)

### **Optional but Important Fields**

7. **Room/Lab** ❌ (Missing)

   - **Why**: Some numbers in timetables might be room/lab numbers
   - **Observation**: Numbers like "9", "10" for labs (CHEM 9, PHY 10)
   - **Needs**: Optional field for room/lab assignment

8. **Lesson Type/Notes** ❌ (Missing)

   - **Why**: Special activities like "POST MOCK", "Science Practical"
   - **Needs**: Optional field for lesson type or notes

9. **Student Groups** ⚠️ (Partially captured)
   - **Why**: Some lessons are for specific groups within a form
   - **Current**: "split" and "groups" exist but unclear
   - **Needs**: Clear group assignment when class is split

---

## Current Implementation Issues

### **Problem 1: Abstract vs Concrete**

- **Current**: Uses abstract "formats" (times per week, duration)
- **Reality**: Lessons are scheduled on specific days and periods
- **Gap**: No way to specify "Math on Monday Period 1"

### **Problem 2: Missing Core Fields**

- No day assignment
- No period/time slot assignment
- Subject and teacher only in groups, not at lesson level

### **Problem 3: Unclear Data Model**

- "formats" array is confusing - what does it represent?
- "groups" structure doesn't match real-world usage
- Split classes logic is unclear

---

## Proposed Data Structure

### **Option A: Grid-Based (Recommended)**

Each lesson is a specific cell in a timetable grid:

```typescript
type Lesson = {
  id: string;
  timetableId: string;
  classId: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  periodStart: number; // Period number (1-10)
  periodEnd: number; // For double periods
  subjectIds: string[]; // Array for combined subjects
  teacherIds: string[]; // Array for multiple teachers
  roomId?: string; // Optional room/lab
  lessonType?: string; // Optional: "regular", "practical", "remedial", etc.
  notes?: string;
  groupId?: string; // If class is split into groups
};
```

### **Option B: Keep Current + Add Schedule**

Keep formats but add explicit scheduling:

```typescript
type Lesson = {
  // Current fields
  classId: string;
  formats: Array<{ timesPerWeek: number; duration: "single" | "double" }>;
  split: boolean;
  groups: Array<{ ... }>;

  // NEW: Explicit schedule
  schedule: Array<{
    day: string;
    periodStart: number;
    periodEnd: number;
    subjectIds: string[];
    teacherIds: string[];
    roomId?: string;
  }>;
};
```

**Recommendation**: Option A is clearer and matches real-world usage.

---

## User-Friendly Structure Proposal

### **Approach 1: Visual Grid Interface** (Most Intuitive) ⭐

**Layout:**

```
┌─────────────────────────────────────────────────────────┐
│  Add Lessons for: [Form 2 ▼]                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Visual Timetable Grid]                               │
│  ┌─────┬─────┬─────┬─────┬─────┐                       │
│  │     │ Mon │ Tue │ Wed │ Thu │ Fri │                 │
│  ├─────┼─────┼─────┼─────┼─────┤                       │
│  │ P1  │     │     │     │     │     │ [Click to add]  │
│  │ 8:00│     │     │     │     │     │                  │
│  ├─────┼─────┼─────┼─────┼─────┤                       │
│  │ P2  │     │     │     │     │     │                  │
│  │ 8:40│     │     │     │     │     │                  │
│  ├─────┼─────┼─────┼─────┼─────┤                       │
│  │Break│ ═══ │ ═══ │ ═══ │ ═══ │ ═══ │ (Locked)         │
│  ├─────┼─────┼─────┼─────┼─────┤                       │
│  │ ... │     │     │     │     │     │                  │
│  └─────┴─────┴─────┴─────┴─────┴─────┘                  │
│                                                         │
│  [Selected Cell: Monday, Period 1]                      │
│  ┌─────────────────────────────────────┐               │
│  │ Subject: [Math ▼]                   │               │
│  │ Teacher(s): [Select... ▼] [Add]     │               │
│  │ Room: [Lab 9 ▼] (optional)          │               │
│  │ Duration: ○ Single  ● Double        │               │
│  │ [Save Lesson] [Cancel]              │               │
│  └─────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────┘
```

**Pros:**

- ✅ Most intuitive - matches physical timetables
- ✅ Visual conflict detection
- ✅ Easy to see what's scheduled
- ✅ Click-to-edit existing lessons

**Cons:**

- ⚠️ More complex to implement
- ⚠️ May be cramped on smaller screens

---

### **Approach 2: Form-Based with Day/Period Selection** (Simpler)

**Layout:**

```
┌─────────────────────────────────────────────────────────┐
│  Add Lesson                                             │
├─────────────────────────────────────────────────────────┤
│  Class: [Form 2 ▼]                                      │
│  Day: [Monday ▼]                                        │
│  Period: [Period 1 (8:00-8:40) ▼]                      │
│  Duration: ○ Single Period  ● Double Period            │
│                                                         │
│  Subject(s): [Math ▼] [Add Another Subject]            │
│  Teacher(s): [Select Teacher... ▼] [Add Teacher]       │
│  Room: [Lab 9 ▼] (optional)                            │
│  Lesson Type: [Regular ▼] (optional)                   │
│                                                         │
│  [Add Lesson] [Add Another]                            │
├─────────────────────────────────────────────────────────┤
│  Scheduled Lessons                                      │
│  ┌───────────────────────────────────────────────────┐ │
│  │ Mon P1 | Form 2 | Math | Teacher 10 | Lab 9    │ │
│  │ Mon P3 | Form 2 | ENG  | Teacher 6  | [Edit]    │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Pros:**

- ✅ Simpler to implement
- ✅ Works well on mobile
- ✅ Clear form structure
- ✅ Easy to add multiple lessons

**Cons:**

- ⚠️ Less visual
- ⚠️ Harder to see conflicts at a glance

---

### **Approach 3: Hybrid** (Recommended) ⭐

**Two Views:**

1. **Grid View** (Default) - Visual timetable
2. **List View** - Form-based entry with summary table

**Features:**

- Toggle between views
- Grid shows all lessons visually
- List view for quick entry
- Both support editing

---

## Key Features to Implement

### **1. Conflict Detection** 🔴 Critical

- **Teacher Conflicts**: Same teacher, same time
- **Class Conflicts**: Same class, same time
- **Room Conflicts**: Same room, same time
- **Visual Indicators**: Highlight conflicts in red
- **Prevention**: Block or warn before saving

### **2. Smart Defaults**

- When selecting a subject, auto-filter teachers who teach it
- When selecting a teacher, show their availability
- Remember last used room for subject/teacher combination

### **3. Bulk Operations**

- Copy lesson to other days
- Copy lesson to other periods
- Copy lesson to other classes
- Delete all lessons for a class

### **4. Break Handling**

- Automatically mark break periods as unavailable
- Show breaks clearly in grid
- Prevent scheduling during breaks

### **5. Double Period Support**

- Select start period, automatically select next period
- Merge cells visually
- Validate consecutive periods

### **6. Combined Subjects**

- Allow selecting multiple subjects (e.g., GEO + HIST)
- Display as "GEO/HIST" in grid
- Each subject can have different teacher

### **7. Multiple Teachers**

- Support multiple teachers per lesson
- Display as "7/11/3" in grid
- Useful for team teaching or practicals

### **8. Room/Lab Management**

- Optional but recommended
- Can be simple text field or dropdown
- Helpful for lab scheduling

---

## Database Schema Changes Needed

### **Current Schema Issues:**

- `formats` is too abstract
- No day/period fields
- Subject/teacher only in groups

### **Proposed Changes:**

```typescript
// Option 1: Replace current structure
export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  timetableId: uuid("timetable_id").notNull(),
  classId: uuid("class_id").notNull(),
  day: varchar("day", { length: 20 }).notNull(), // "Monday", "Tuesday", etc.
  periodStart: integer("period_start").notNull(),
  periodEnd: integer("period_end").notNull(), // For double periods
  subjectIds: jsonb("subject_ids").$type<string[]>().notNull(),
  teacherIds: jsonb("teacher_ids").$type<string[]>().notNull(),
  roomId: varchar("room_id", { length: 64 }), // Optional
  lessonType: varchar("lesson_type", { length: 64 }), // Optional
  notes: varchar("notes", { length: 512 }), // Optional
  groupId: uuid("group_id"), // Optional, for split classes
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Option 2: Keep backward compatibility, add schedule
// Add new table for lesson schedule
export const lessonSchedules = pgTable("lesson_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id),
  day: varchar("day", { length: 20 }).notNull(),
  periodStart: integer("period_start").notNull(),
  periodEnd: integer("period_end").notNull(),
  subjectIds: jsonb("subject_ids").$type<string[]>().notNull(),
  teacherIds: jsonb("teacher_ids").$type<string[]>().notNull(),
  roomId: varchar("room_id", { length: 64 }),
});
```

**Recommendation**: Option 1 is cleaner, but Option 2 maintains backward compatibility.

---

## User Experience Flow

### **Scenario 1: Adding a Single Lesson**

1. User selects class (Form 2)
2. User clicks on grid cell (Monday, Period 1)
3. Modal/form appears with:
   - Pre-filled: Day, Period, Class
   - Subject dropdown (from subject table)
   - Teacher dropdown (filtered by subject)
   - Room dropdown (optional)
   - Duration toggle (single/double)
4. User fills in details
5. System checks for conflicts
6. If conflicts, show warning with details
7. User confirms or adjusts
8. Lesson saved, appears in grid

### **Scenario 2: Adding Multiple Lessons (Same Subject)**

1. User selects class and subject
2. User selects "Add to Multiple Days/Periods"
3. Checkboxes appear for days/periods
4. User selects multiple slots
5. System creates lessons for each slot
6. Shows summary of created lessons

### **Scenario 3: Copying Lessons**

1. User right-clicks on existing lesson
2. Menu appears: "Copy to other days", "Copy to other periods", "Copy to other classes"
3. User selects target(s)
4. System creates copies
5. User can edit copies if needed

---

## Implementation Priority

### **Phase 1: Core Functionality** (Must Have)

1. ✅ Day selection
2. ✅ Period/time slot selection
3. ✅ Subject selection (use subject table)
4. ✅ Teacher selection (allow multiple)
5. ✅ Basic conflict detection (teacher, class)
6. ✅ Single/double period support

### **Phase 2: Enhanced Features** (Should Have)

1. ⚠️ Room/lab assignment
2. ⚠️ Combined subjects
3. ⚠️ Visual grid interface
4. ⚠️ Better conflict visualization
5. ⚠️ Break period handling

### **Phase 3: Advanced Features** (Nice to Have)

1. 🔵 Bulk operations
2. 🔵 Drag-and-drop
3. 🔵 Lesson templates
4. 🔵 Export/import
5. 🔵 Auto-scheduling suggestions

---

## Questions to Resolve

1. **Teacher Numbers**: What do numbers like "7/11/3" represent?

   - Multiple teachers?
   - Teacher + assistants?
   - Teacher groups?
   - **Action**: Need clarification, but support multiple teachers for now

2. **Room Numbers**: Are numbers like "9", "10" room numbers?

   - **Action**: Add optional room field

3. **Combined Subjects**: How to handle "GEO/HIST"?

   - Two separate subjects?
   - One combined subject?
   - **Action**: Allow multiple subjects per lesson

4. **Different Timetable Types**: Regular vs Remedial vs Evening

   - Same structure, different periods?
   - Separate timetables?
   - **Action**: Use same structure, different bell schedules

5. **Split Classes**: When is a class "split"?
   - Always split?
   - Only for certain subjects?
   - **Action**: Make it per-lesson, not per-class

---

## Recommended Next Steps

1. **Update Database Schema**: Add day, period, subjectIds, teacherIds fields
2. **Create Grid Component**: Visual timetable grid
3. **Update LessonsStep**: Replace abstract formats with concrete scheduling
4. **Implement Conflict Detection**: Real-time validation
5. **Add Room Management**: Optional but useful
6. **Test with Real Data**: Use actual timetable examples

---

## Summary

The current implementation is too abstract. Real timetables require:

- **Concrete scheduling**: Specific day + period
- **Subject at lesson level**: Not just in groups
- **Teacher at lesson level**: Required, allow multiple
- **Visual interface**: Grid matching physical timetables
- **Conflict detection**: Critical for usability

The recommended approach is a **hybrid visual grid + form interface** that allows users to see and edit lessons in a familiar format while providing powerful bulk operations and conflict detection.
