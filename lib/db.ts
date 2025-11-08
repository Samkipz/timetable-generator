import { db, schema } from "@/src/db";
import { eq, desc, inArray, and } from "drizzle-orm";

// Schools CRUD
export async function getAllSchools() {
  const result = await db.select().from(schema.schools).orderBy(desc(schema.schools.createdAt));
  return result.map(s => ({
    id: s.id,
    name: s.name,
    createdAt: s.createdAt.getTime(),
  }));
}

export async function getSchoolById(id: string) {
  const result = await db.select().from(schema.schools).where(eq(schema.schools.id, id)).limit(1);
  if (result.length === 0) return undefined;
  const s = result[0];
  return {
    id: s.id,
    name: s.name,
    createdAt: s.createdAt.getTime(),
  };
}

export async function createSchool(name: string) {
  const result = await db.insert(schema.schools).values({ name }).returning();
  if (result.length === 0) return null;
  const s = result[0];
  return {
    id: s.id,
    name: s.name,
    createdAt: s.createdAt.getTime(),
  };
}

export async function deleteSchool(id: string) {
  try {
    await db.delete(schema.schools).where(eq(schema.schools.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting school:", error);
    return false;
  }
}

// Timetables CRUD
export async function getTimetablesBySchool(schoolId: string) {
  const result = await db
    .select()
    .from(schema.timetables)
    .where(eq(schema.timetables.schoolId, schoolId))
    .orderBy(desc(schema.timetables.createdAt));
  
  // Fetch related data
  const timetables = await Promise.all(
    result.map(async (t) => {
      const [bellGroups, classesList, teachersList, lessonsList] = await Promise.all([
        // Get bell schedule groups
        db
          .select()
          .from(schema.bellScheduleGroups)
          .where(eq(schema.bellScheduleGroups.timetableId, t.id))
          .orderBy(schema.bellScheduleGroups.sortOrder),
        // Get classes for this school
        db
          .select()
          .from(schema.classes)
          .where(eq(schema.classes.schoolId, schoolId)),
        // Get teachers for this school (will be processed with subjects below)
        db
          .select()
          .from(schema.teachers)
          .where(eq(schema.teachers.schoolId, schoolId)),
        // Get lessons for this timetable
        db
          .select()
          .from(schema.lessons)
          .where(eq(schema.lessons.timetableId, t.id)),
      ]);

      // Get time blocks for bell groups
      const bellSchedule = await Promise.all(
        bellGroups.map(async (group) => {
          const blocks = await db
            .select()
            .from(schema.timeBlocks)
            .where(eq(schema.timeBlocks.groupId, group.id))
            .orderBy(schema.timeBlocks.sortOrder);
          
          return {
            id: group.id,
            label: group.label,
            days: group.days.split(","),
            blocks: blocks.map(b => ({
              id: b.id,
              type: b.type as "period" | "break",
              name: b.name,
              start: b.start,
              end: b.end,
            })),
          };
        })
      );

      return {
        id: t.id,
        schoolId: t.schoolId,
        name: t.name,
        term: t.term || undefined,
        createdAt: t.createdAt.getTime(),
  data: {
          bellSchedule: bellSchedule.length > 0 ? { groups: bellSchedule } : undefined,
          classes: classesList.map(c => ({
            id: c.id,
            name: c.name,
            stream: c.stream || undefined,
            numStudents: c.numStudents || undefined,
          })),
          teachers: await Promise.all(
            teachersList.map(async (teacher) => {
              const teacherSubjects = await db
                .select({
                  subjectId: schema.teacherSubjects.subjectId,
                  subject: schema.subjects,
                })
                .from(schema.teacherSubjects)
                .innerJoin(schema.subjects, eq(schema.teacherSubjects.subjectId, schema.subjects.id))
                .where(eq(schema.teacherSubjects.teacherId, teacher.id));
              
              const subjects = teacherSubjects.map(ts => ({
                id: ts.subject.id,
                code: ts.subject.code || undefined,
                name: ts.subject.name,
              }));
              
              return {
            id: teacher.id,
            name: teacher.name,
            code: teacher.code,
                subjects: subjects.length > 0 ? subjects : (teacher.subjects ? teacher.subjects.split(",").map((s: string) => ({ name: s.trim() })) : []),
            unavailable: teacher.unavailable || undefined,
              };
            })
          ),
          lessons: lessonsList.map(l => ({
            id: l.id,
            classId: l.classId,
            className: l.className,
            classStream: l.classStream || undefined,
            formats: l.formats,
            split: l.split,
            groups: l.groups || [],
          })),
        },
      };
    })
  );

  return timetables;
}

export async function getTimetableById(id: string) {
  const result = await db.select().from(schema.timetables).where(eq(schema.timetables.id, id)).limit(1);
  if (result.length === 0) return undefined;
  const t = result[0];

  const [bellGroups, classesList, teachersList, lessonsList] = await Promise.all([
    db
      .select()
      .from(schema.bellScheduleGroups)
      .where(eq(schema.bellScheduleGroups.timetableId, t.id))
      .orderBy(schema.bellScheduleGroups.sortOrder),
    db
      .select()
      .from(schema.classes)
      .where(eq(schema.classes.schoolId, t.schoolId)),
    db
      .select()
      .from(schema.teachers)
      .where(eq(schema.teachers.schoolId, t.schoolId)),
    db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.timetableId, t.id)),
  ]);

  const bellSchedule = await Promise.all(
    bellGroups.map(async (group) => {
      const blocks = await db
        .select()
        .from(schema.timeBlocks)
        .where(eq(schema.timeBlocks.groupId, group.id))
        .orderBy(schema.timeBlocks.sortOrder);
      
      return {
        id: group.id,
        label: group.label,
        days: group.days.split(","),
        blocks: blocks.map(b => ({
          id: b.id,
          type: b.type as "period" | "break",
          name: b.name,
          start: b.start,
          end: b.end,
        })),
      };
    })
  );

  return {
    id: t.id,
    schoolId: t.schoolId,
    name: t.name,
    term: t.term || undefined,
    createdAt: t.createdAt.getTime(),
    data: {
      bellSchedule: bellSchedule.length > 0 ? { groups: bellSchedule } : undefined,
      classes: classesList.map(c => ({
        id: c.id,
        name: c.name,
        stream: c.stream || undefined,
        numStudents: c.numStudents || undefined,
      })),
      teachers: await Promise.all(
        teachersList.map(async (teacher) => {
          const teacherSubjects = await db
            .select({
              subjectId: schema.teacherSubjects.subjectId,
              subject: schema.subjects,
            })
            .from(schema.teacherSubjects)
            .innerJoin(schema.subjects, eq(schema.teacherSubjects.subjectId, schema.subjects.id))
            .where(eq(schema.teacherSubjects.teacherId, teacher.id));
          
          const subjects = teacherSubjects.map(ts => ({
            id: ts.subject.id,
            code: ts.subject.code || undefined,
            name: ts.subject.name,
          }));
          
          return {
        id: teacher.id,
        name: teacher.name,
        code: teacher.code,
            subjects: subjects.length > 0 ? subjects : (teacher.subjects ? teacher.subjects.split(",").map((s: string) => ({ name: s.trim() })) : []),
        unavailable: teacher.unavailable || undefined,
          };
        })
      ),
      lessons: lessonsList.map(l => ({
        id: l.id,
        classId: l.classId,
        className: l.className,
        classStream: l.classStream || undefined,
        formats: l.formats,
        split: l.split,
        groups: l.groups || [],
      })),
    },
  };
}

export async function createTimetable(schoolId: string, name: string, term?: string) {
  const result = await db
    .insert(schema.timetables)
    .values({ schoolId, name, term: term || null })
    .returning();
  
  if (result.length === 0) return null;
  const t = result[0];
  return {
    id: t.id,
    schoolId: t.schoolId,
    name: t.name,
    term: t.term || undefined,
    createdAt: t.createdAt.getTime(),
    data: {},
  };
}

export async function updateTimetableData(id: string, data: any) {
  try {
    // Update bell schedule if present
    if (data.bellSchedule?.groups) {
      // Delete existing bell schedule
      const existingGroups = await db
        .select()
        .from(schema.bellScheduleGroups)
        .where(eq(schema.bellScheduleGroups.timetableId, id));
      
      for (const group of existingGroups) {
        await db.delete(schema.timeBlocks).where(eq(schema.timeBlocks.groupId, group.id));
      }
      await db.delete(schema.bellScheduleGroups).where(eq(schema.bellScheduleGroups.timetableId, id));

      // Insert new bell schedule
      for (let i = 0; i < data.bellSchedule.groups.length; i++) {
        const group = data.bellSchedule.groups[i];
        const [insertedGroup] = await db
          .insert(schema.bellScheduleGroups)
          .values({
            timetableId: id,
            label: group.label,
            days: group.days.join(","),
            sortOrder: i,
          })
          .returning();

        for (let j = 0; j < group.blocks.length; j++) {
          const block = group.blocks[j];
          await db.insert(schema.timeBlocks).values({
            groupId: insertedGroup.id,
            type: block.type,
            name: block.name,
            start: block.start,
            end: block.end,
            sortOrder: j,
          });
        }
      }
    }

    // Update classes if present (these are school-level, not timetable-level)
    // Classes are managed separately via /api/classes

    // Update teachers if present (these are school-level, not timetable-level)
    // Teachers are managed separately via /api/teachers

    // Update lessons if present
    if (data.lessons) {
      // Delete existing lessons
      await db.delete(schema.lessons).where(eq(schema.lessons.timetableId, id));

      // Insert new lessons
      for (const lesson of data.lessons) {
        await db.insert(schema.lessons).values({
          timetableId: id,
          classId: lesson.classId,
          className: lesson.className,
          classStream: lesson.classStream || null,
          formats: lesson.formats,
          split: lesson.split,
          groups: lesson.groups || null,
        });
      }
    }

    return true;
  } catch (error) {
    console.error("Error updating timetable data:", error);
    return false;
  }
}

export async function deleteTimetable(id: string) {
  try {
    // Cascade delete will handle bell schedule groups and time blocks
    await db.delete(schema.timetables).where(eq(schema.timetables.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting timetable:", error);
    return false;
  }
}

// Classes CRUD
export async function getClassesBySchool(schoolId: string) {
  const result = await db
    .select()
    .from(schema.classes)
    .where(eq(schema.classes.schoolId, schoolId))
    .orderBy(desc(schema.classes.createdAt));
  
  return result.map(c => ({
    id: c.id,
    name: c.name,
    stream: c.stream || undefined,
    numStudents: c.numStudents || undefined,
  }));
}

export async function createClass(schoolId: string, name: string, stream?: string, numStudents?: number) {
  const result = await db
    .insert(schema.classes)
    .values({
      schoolId,
    name,
      stream: stream || null,
      numStudents: numStudents || null,
    })
    .returning();
  
  if (result.length === 0) return null;
  const c = result[0];
  return {
    id: c.id,
    name: c.name,
    stream: c.stream || undefined,
    numStudents: c.numStudents || undefined,
  };
}

export async function deleteClass(id: string) {
  try {
    await db.delete(schema.classes).where(eq(schema.classes.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting class:", error);
    return false;
  }
}

// Subjects CRUD
export async function getSubjectsBySchool(schoolId: string) {
  const result = await db
    .select()
    .from(schema.subjects)
    .where(eq(schema.subjects.schoolId, schoolId))
    .orderBy(schema.subjects.name);
  
  return result.map(s => ({
    id: s.id,
    code: s.code || undefined,
    name: s.name,
  }));
}

export async function createSubject(schoolId: string, name: string, code?: string) {
  const result = await db
    .insert(schema.subjects)
    .values({
      schoolId,
      name,
      code: code || null,
    })
    .returning();
  
  if (result.length === 0) return null;
  const s = result[0];
  return {
    id: s.id,
    code: s.code || undefined,
    name: s.name,
  };
}

export async function getSubjectById(id: string) {
  const result = await db
    .select()
    .from(schema.subjects)
    .where(eq(schema.subjects.id, id))
    .limit(1);
  
  if (result.length === 0) return null;
  const s = result[0];
  return {
    id: s.id,
    code: s.code || undefined,
    name: s.name,
  };
}

export async function deleteSubject(id: string) {
  try {
    await db.delete(schema.subjects).where(eq(schema.subjects.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting subject:", error);
    return false;
  }
}

// Teachers CRUD
export async function getTeachersBySchool(schoolId: string) {
  const result = await db
    .select()
    .from(schema.teachers)
    .where(eq(schema.teachers.schoolId, schoolId))
    .orderBy(schema.teachers.code);
  
  // Get subjects for each teacher
  const teachersWithSubjects = await Promise.all(
    result.map(async (t) => {
      const teacherSubjects = await db
        .select({
          subjectId: schema.teacherSubjects.subjectId,
          subject: schema.subjects,
        })
        .from(schema.teacherSubjects)
        .innerJoin(schema.subjects, eq(schema.teacherSubjects.subjectId, schema.subjects.id))
        .where(eq(schema.teacherSubjects.teacherId, t.id));
      
      const subjects = teacherSubjects.map(ts => ({
        id: ts.subject.id,
        code: ts.subject.code || undefined,
        name: ts.subject.name,
      }));
      
      return {
    id: t.id,
    name: t.name,
    code: t.code,
        subjects: subjects.length > 0 ? subjects : (t.subjects ? t.subjects.split(",").map((s: string) => ({ name: s.trim() })) : []), // fallback to old format
    unavailable: t.unavailable || undefined,
      };
    })
  );
  
  return teachersWithSubjects;
}

export async function createTeacher(
  schoolId: string,
  name: string,
  code: number,
  subjectIds: string[],
  unavailable?: string
) {
  const result = await db
    .insert(schema.teachers)
    .values({
    schoolId,
    name,
      code,
      subjects: null, // deprecated, using junction table now
      unavailable: unavailable || null,
    })
    .returning();
  
  if (result.length === 0) return null;
  const t = result[0];
  
  // Create teacher-subject relationships
  if (subjectIds.length > 0) {
    await db.insert(schema.teacherSubjects).values(
      subjectIds.map(subjectId => ({
        teacherId: t.id,
        subjectId,
      }))
    );
  }
  
  // Fetch the created teacher with subjects
  const teacherSubjects = await db
    .select({
      subjectId: schema.teacherSubjects.subjectId,
      subject: schema.subjects,
    })
    .from(schema.teacherSubjects)
    .innerJoin(schema.subjects, eq(schema.teacherSubjects.subjectId, schema.subjects.id))
    .where(eq(schema.teacherSubjects.teacherId, t.id));
  
  const subjects = teacherSubjects.map(ts => ({
    id: ts.subject.id,
    code: ts.subject.code || undefined,
    name: ts.subject.name,
  }));
  
  return {
    id: t.id,
    name: t.name,
    code: t.code,
    subjects,
    unavailable: t.unavailable || undefined,
  };
}

export async function deleteTeacher(id: string) {
  try {
    // Cascade delete will handle teacher_subjects
    await db.delete(schema.teachers).where(eq(schema.teachers.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting teacher:", error);
    return false;
  }
}

// Lessons CRUD
export async function getLessonsByTimetable(timetableId: string) {
  const result = await db
    .select()
    .from(schema.lessons)
    .where(eq(schema.lessons.timetableId, timetableId))
    .orderBy(schema.lessons.day, schema.lessons.periodStart);
  
  return result.map(l => ({
    id: l.id,
    classId: l.classId,
    className: l.className,
    classStream: l.classStream || undefined,
    // New fields
    day: l.day || undefined,
    periodStart: l.periodStart || undefined,
    periodEnd: l.periodEnd || undefined,
    subjectIds: l.subjectIds || [],
    teacherIds: l.teacherIds || [],
    roomId: l.roomId || undefined,
    lessonType: l.lessonType || undefined,
    notes: l.notes || undefined,
    groupId: l.groupId || undefined,
    // Legacy fields (for backward compatibility)
    formats: l.formats || undefined,
    split: l.split,
    groups: l.groups || [],
  }));
}

export async function createLesson(
  timetableId: string,
  classId: string,
  className: string,
  classStream: string | undefined,
  day: string,
  periodStart: number,
  periodEnd: number,
  subjectIds: string[],
  teacherIds: string[],
  roomId?: string,
  lessonType?: string,
  notes?: string,
  groupId?: string,
  requirementId?: string
) {
  const result = await db
    .insert(schema.lessons)
    .values({
      timetableId,
      classId,
      className,
      classStream: classStream || null,
      day,
      periodStart,
      periodEnd,
      subjectIds,
      teacherIds,
      roomId: roomId || null,
      lessonType: lessonType || null,
      notes: notes || null,
      groupId: groupId || null,
      requirementId: requirementId || null,
      // Legacy fields (set to null for new lessons)
      formats: null,
      split: false,
      groups: null,
    })
    .returning();
  
  if (result.length === 0) return null;
  const l = result[0];
  return {
    id: l.id,
    classId: l.classId,
    className: l.className,
    classStream: l.classStream || undefined,
    day: l.day || undefined,
    periodStart: l.periodStart || undefined,
    periodEnd: l.periodEnd || undefined,
    subjectIds: l.subjectIds || [],
    teacherIds: l.teacherIds || [],
    roomId: l.roomId || undefined,
    lessonType: l.lessonType || undefined,
    notes: l.notes || undefined,
    groupId: l.groupId || undefined,
    formats: l.formats || undefined,
    split: l.split,
    groups: l.groups || [],
  };
}

// Check for conflicts
export async function checkLessonConflicts(
  timetableId: string,
  day: string,
  periodStart: number,
  periodEnd: number,
  excludeLessonId?: string,
  newTeacherIds?: string[],
  newClassId?: string,
  newRoomId?: string
) {
  const conflicts: Array<{ type: string; lesson: any }> = [];
  
  // Find lessons that overlap with this time slot
  const overlappingLessons = await db
    .select()
    .from(schema.lessons)
    .where(
      eq(schema.lessons.timetableId, timetableId)
    );
  
  const filtered = overlappingLessons.filter(l => {
    if (excludeLessonId && l.id === excludeLessonId) return false;
    if (!l.day || l.day !== day) return false;
    if (!l.periodStart || !l.periodEnd) return false;
    
    // Check for overlap: periods overlap if they share any period number
    const lessonPeriods = new Set<number>();
    for (let p = l.periodStart; p <= l.periodEnd; p++) {
      lessonPeriods.add(p);
    }
    
    const newPeriods = new Set<number>();
    for (let p = periodStart; p <= periodEnd; p++) {
      newPeriods.add(p);
    }
    
    // Check if sets intersect
    for (const p of lessonPeriods) {
      if (newPeriods.has(p)) return true;
    }
    return false;
  });
  
  for (const lesson of filtered) {
    // Check teacher conflicts (only if newTeacherIds provided)
    if (newTeacherIds && Array.isArray(newTeacherIds) && newTeacherIds.length > 0) {
      const lessonTeacherIds = (lesson.teacherIds as string[]) || [];
      const hasOverlap = newTeacherIds.some(id => lessonTeacherIds.includes(id));
      if (hasOverlap) {
        conflicts.push({
          type: "teacher",
          lesson: {
            id: lesson.id,
            className: lesson.className,
            teacherIds: lessonTeacherIds,
          },
        });
      }
    }
    
    // Check class conflicts (only if newClassId provided)
    if (newClassId && lesson.classId === newClassId) {
      conflicts.push({
        type: "class",
        lesson: {
          id: lesson.id,
          className: lesson.className,
          subjectIds: lesson.subjectIds,
        },
      });
    }
    
    // Check room conflicts (only if newRoomId provided and both have rooms)
    if (newRoomId && lesson.roomId && lesson.roomId === newRoomId) {
      conflicts.push({
        type: "room",
        lesson: {
          id: lesson.id,
          className: lesson.className,
          roomId: lesson.roomId,
        },
      });
    }
  }
  
  return conflicts;
}

export async function deleteLesson(id: string) {
  try {
    await db.delete(schema.lessons).where(eq(schema.lessons.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting lesson:", error);
    return false;
  }
}

// Lesson Requirements CRUD
export async function getLessonRequirementsByTimetable(timetableId: string) {
  const result = await db
    .select()
    .from(schema.lessonRequirements)
    .where(eq(schema.lessonRequirements.timetableId, timetableId))
    .orderBy(schema.lessonRequirements.createdAt);
  
  return result.map(r => ({
    id: r.id,
    classId: r.classId,
    className: r.className,
    classStream: r.classStream || undefined,
    subjectIds: r.subjectIds || [],
    isGroupLesson: r.isGroupLesson,
    groupName: r.groupName || undefined,
    timesPerWeek: r.timesPerWeek,
    durationType: r.durationType,
    singlePeriods: r.singlePeriods || undefined,
    doublePeriods: r.doublePeriods || undefined,
    teacherIds: r.teacherIds || [],
    preferences: r.preferences || {},
  }));
}

export async function createLessonRequirement(
  timetableId: string,
  classId: string,
  className: string,
  classStream: string | undefined,
  subjectIds: string[],
  isGroupLesson: boolean,
  groupName: string | undefined,
  timesPerWeek: number,
  durationType: "single" | "double" | "mixed" | "custom",
  singlePeriods: number | undefined,
  doublePeriods: number | undefined,
  teacherIds: string[],
  preferences: any
) {
  const result = await db
    .insert(schema.lessonRequirements)
    .values({
      timetableId,
      classId,
      className,
      classStream: classStream || null,
      subjectIds,
      isGroupLesson,
      groupName: groupName || null,
      timesPerWeek,
      durationType,
      singlePeriods: singlePeriods || null,
      doublePeriods: doublePeriods || null,
      teacherIds,
      preferences: preferences || null,
    })
    .returning();
  
  if (result.length === 0) return null;
  const r = result[0];
  return {
    id: r.id,
    classId: r.classId,
    className: r.className,
    classStream: r.classStream || undefined,
    subjectIds: r.subjectIds || [],
    isGroupLesson: r.isGroupLesson,
    groupName: r.groupName || undefined,
    timesPerWeek: r.timesPerWeek,
    durationType: r.durationType,
    singlePeriods: r.singlePeriods || undefined,
    doublePeriods: r.doublePeriods || undefined,
    teacherIds: r.teacherIds || [],
    preferences: r.preferences || {},
  };
}

export async function updateLessonRequirement(
  id: string,
  classId: string,
  className: string,
  classStream: string | undefined,
  subjectIds: string[],
  isGroupLesson: boolean,
  groupName: string | undefined,
  timesPerWeek: number,
  durationType: "single" | "double" | "mixed" | "custom",
  singlePeriods: number | undefined,
  doublePeriods: number | undefined,
  teacherIds: string[],
  preferences: any
) {
  const result = await db
    .update(schema.lessonRequirements)
    .set({
      classId,
      className,
      classStream: classStream || null,
      subjectIds,
      isGroupLesson,
      groupName: groupName || null,
      timesPerWeek,
      durationType,
      singlePeriods: singlePeriods || null,
      doublePeriods: doublePeriods || null,
      teacherIds,
      preferences: preferences || null,
    })
    .where(eq(schema.lessonRequirements.id, id))
    .returning();
  
  if (result.length === 0) return null;
  const r = result[0];
  return {
    id: r.id,
    classId: r.classId,
    className: r.className,
    classStream: r.classStream || undefined,
    subjectIds: r.subjectIds || [],
    isGroupLesson: r.isGroupLesson,
    groupName: r.groupName || undefined,
    timesPerWeek: r.timesPerWeek,
    durationType: r.durationType,
    singlePeriods: r.singlePeriods || undefined,
    doublePeriods: r.doublePeriods || undefined,
    teacherIds: r.teacherIds || [],
    preferences: r.preferences || {},
  };
}

export async function deleteLessonRequirement(id: string) {
  try {
    await db.delete(schema.lessonRequirements).where(eq(schema.lessonRequirements.id, id));
    return true;
  } catch (error) {
    console.error("Error deleting lesson requirement:", error);
    return false;
  }
}

// Bell Schedule CRUD
export async function getBellScheduleByTimetable(timetableId: string) {
  const groups = await db
    .select()
    .from(schema.bellScheduleGroups)
    .where(eq(schema.bellScheduleGroups.timetableId, timetableId))
    .orderBy(schema.bellScheduleGroups.sortOrder);
  
  const bellSchedule = await Promise.all(
    groups.map(async (group) => {
      const blocks = await db
        .select()
        .from(schema.timeBlocks)
        .where(eq(schema.timeBlocks.groupId, group.id))
        .orderBy(schema.timeBlocks.sortOrder);
      
      return {
        id: group.id,
        label: group.label,
        days: group.days.split(","),
        blocks: blocks.map(b => ({
          id: b.id,
          type: b.type as "period" | "break",
          name: b.name,
          start: b.start,
          end: b.end,
        })),
      };
    })
  );

  return bellSchedule.length > 0 ? { groups: bellSchedule } : null;
}

export async function updateBellSchedule(timetableId: string, bellSchedule: any) {
  try {
    // Delete existing bell schedule
    const existingGroups = await db
      .select()
      .from(schema.bellScheduleGroups)
      .where(eq(schema.bellScheduleGroups.timetableId, timetableId));
    
    for (const group of existingGroups) {
      await db.delete(schema.timeBlocks).where(eq(schema.timeBlocks.groupId, group.id));
    }
    await db.delete(schema.bellScheduleGroups).where(eq(schema.bellScheduleGroups.timetableId, timetableId));

    // Insert new bell schedule
    if (bellSchedule?.groups && bellSchedule.groups.length > 0) {
      for (let i = 0; i < bellSchedule.groups.length; i++) {
        const group = bellSchedule.groups[i];
        const [insertedGroup] = await db
          .insert(schema.bellScheduleGroups)
          .values({
            timetableId,
            label: group.label,
            days: Array.isArray(group.days) ? group.days.join(",") : group.days,
            sortOrder: i,
          })
          .returning();

        if (group.blocks && group.blocks.length > 0) {
          for (let j = 0; j < group.blocks.length; j++) {
            const block = group.blocks[j];
            await db.insert(schema.timeBlocks).values({
              groupId: insertedGroup.id,
              type: block.type,
              name: block.name,
              start: block.start,
              end: block.end,
              sortOrder: j,
            });
          }
        }
      }
    }

    return true;
  } catch (error) {
    console.error("Error updating bell schedule:", error);
    return false;
  }
}
