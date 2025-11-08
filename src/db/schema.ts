import { pgTable, uuid, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const schools = pgTable("schools", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const timetables = pgTable("timetables", {
  id: uuid("id").primaryKey().defaultRandom(),
  schoolId: uuid("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  term: varchar("term", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  schoolId: uuid("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  stream: varchar("stream", { length: 64 }),
  numStudents: integer("num_students"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  schoolId: uuid("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  code: varchar("code", { length: 16 }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const teachers = pgTable("teachers", {
  id: uuid("id").primaryKey().defaultRandom(),
  schoolId: uuid("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  code: integer("code").notNull(),
  subjects: varchar("subjects", { length: 1024 }), // kept for backward compatibility, will be deprecated
  unavailable: varchar("unavailable", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const teacherSubjects = pgTable("teacher_subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  teacherId: uuid("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
  subjectId: uuid("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const bellScheduleGroups = pgTable("bell_schedule_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  timetableId: uuid("timetable_id").notNull().references(() => timetables.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 255 }).notNull(),
  days: varchar("days", { length: 255 }).notNull(), // CSV of days
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const timeBlocks = pgTable("time_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  groupId: uuid("group_id").notNull().references(() => bellScheduleGroups.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 16 }).notNull(), // period | break
  name: varchar("name", { length: 255 }).notNull(),
  start: varchar("start", { length: 8 }).notNull(), // HH:MM
  end: varchar("end", { length: 8 }).notNull(),   // HH:MM
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const lessonRequirements = pgTable("lesson_requirements", {
  id: uuid("id").primaryKey().defaultRandom(),
  timetableId: uuid("timetable_id").notNull().references(() => timetables.id, { onDelete: "cascade" }),
  classId: uuid("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
  className: varchar("class_name", { length: 255 }).notNull(),
  classStream: varchar("class_stream", { length: 64 }),
  // Subjects
  subjectIds: jsonb("subject_ids").$type<string[]>().notNull(),
  isGroupLesson: boolean("is_group_lesson").default(false).notNull(),
  groupName: varchar("group_name", { length: 64 }),
  // Frequency & Duration
  timesPerWeek: integer("times_per_week").notNull(),
  durationType: varchar("duration_type", { length: 20 }).notNull(), // "single" | "double" | "mixed" | "custom"
  singlePeriods: integer("single_periods"),
  doublePeriods: integer("double_periods"),
  // Teachers (one per subject if group lesson)
  teacherIds: jsonb("teacher_ids").$type<string[]>().notNull(),
  // Preferences (JSONB for flexibility)
  preferences: jsonb("preferences").$type<{
    balanceType?: "balanced" | "custom" | "flexible";
    preferredPeriods?: number[];
    avoidPeriods?: number[];
    avoidDays?: string[];
    requiredRoomId?: string;
    lessonType?: string;
    preferConsecutive?: boolean;
  }>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  timetableId: uuid("timetable_id").notNull().references(() => timetables.id, { onDelete: "cascade" }),
  classId: uuid("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
  className: varchar("class_name", { length: 255 }).notNull(),
  classStream: varchar("class_stream", { length: 64 }),
  // New concrete scheduling fields
  day: varchar("day", { length: 20 }), // "Monday", "Tuesday", etc.
  periodStart: integer("period_start"), // Period number (1-10)
  periodEnd: integer("period_end"), // For double periods
  subjectIds: jsonb("subject_ids").$type<string[]>(), // Array of subject IDs
  teacherIds: jsonb("teacher_ids").$type<string[]>(), // Array of teacher IDs
  roomId: varchar("room_id", { length: 64 }), // Optional room/lab
  lessonType: varchar("lesson_type", { length: 64 }), // Optional: "regular", "practical", "remedial", etc.
  notes: varchar("notes", { length: 512 }), // Optional notes
  groupId: varchar("group_id", { length: 64 }), // Optional, for split classes
  requirementId: uuid("requirement_id").references(() => lessonRequirements.id, { onDelete: "set null" }), // Link to requirement
  // Legacy fields (kept for backward compatibility, will be deprecated)
  formats: jsonb("formats").$type<Array<{ timesPerWeek: number; duration: "single" | "double" }>>(),
  split: boolean("split").default(false).notNull(),
  groups: jsonb("groups").$type<Array<{ id: string; name: string; teacherId?: string; subjects: string[] }>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const schoolsRelations = relations(schools, ({ many }) => ({
  timetables: many(timetables),
  classes: many(classes),
  teachers: many(teachers),
  subjects: many(subjects),
}));

export const timetablesRelations = relations(timetables, ({ one, many }) => ({
  school: one(schools, { fields: [timetables.schoolId], references: [schools.id] }),
  bellGroups: many(bellScheduleGroups),
  lessons: many(lessons),
}));

export const bellScheduleGroupsRelations = relations(bellScheduleGroups, ({ one, many }) => ({
  timetable: one(timetables, { fields: [bellScheduleGroups.timetableId], references: [timetables.id] }),
  blocks: many(timeBlocks),
}));

export const timeBlocksRelations = relations(timeBlocks, ({ one }) => ({
  group: one(bellScheduleGroups, { fields: [timeBlocks.groupId], references: [bellScheduleGroups.id] }),
}));

export const classesRelations = relations(classes, ({ one }) => ({
  school: one(schools, { fields: [classes.schoolId], references: [schools.id] }),
}));

export const teachersRelations = relations(teachers, ({ one, many }) => ({
  school: one(schools, { fields: [teachers.schoolId], references: [schools.id] }),
  teacherSubjects: many(teacherSubjects),
}));

export const lessonRequirementsRelations = relations(lessonRequirements, ({ one, many }) => ({
  timetable: one(timetables, { fields: [lessonRequirements.timetableId], references: [timetables.id] }),
  class: one(classes, { fields: [lessonRequirements.classId], references: [classes.id] }),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  school: one(schools, { fields: [subjects.schoolId], references: [schools.id] }),
  teacherSubjects: many(teacherSubjects),
}));

export const teacherSubjectsRelations = relations(teacherSubjects, ({ one }) => ({
  teacher: one(teachers, { fields: [teacherSubjects.teacherId], references: [teachers.id] }),
  subject: one(subjects, { fields: [teacherSubjects.subjectId], references: [subjects.id] }),
}));

export const lessonsRelations = relations(lessons, ({ one }) => ({
  timetable: one(timetables, { fields: [lessons.timetableId], references: [timetables.id] }),
  class: one(classes, { fields: [lessons.classId], references: [classes.id] }),
}));


