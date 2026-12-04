import { prisma } from "@/lib/prisma";

export type Course = {
  id: number;
  code: string;
  name: string;
  termId: number;
  term: string;
  notes: string;
};

export type CourseFieldErrors = Partial<
  Record<"code" | "name" | "termId" | "notes", string>
>;

export function validateCourse(values: {
  code: string;
  name: string;
  termId: number;
  notes: string;
}): CourseFieldErrors {
  const errors: CourseFieldErrors = {};

  if (!values.code.trim()) {
    errors.code = "Course code can't be blank.";
  }
  if (!values.name.trim()) {
    errors.name = "Course name can't be blank.";
  }
  if (!Number.isInteger(values.termId) || values.termId < 1) {
    errors.termId = "Pick a term.";
  }
  if (!values.notes.trim()) {
    errors.notes = "Notes can't be blank.";
  }

  return errors;
}

export async function getCourses(): Promise<Course[]> {
  const courses = await prisma.course.findMany({
    orderBy: { id: "asc" },
    include: { term: { select: { name: true } } },
  });
  return courses.map(mapCourse);
}

export async function getCourseById(id: number): Promise<Course | undefined> {
  const course = await prisma.course.findUnique({
    where: { id },
    include: { term: { select: { name: true } } },
  });
  return course ? mapCourse(course) : undefined;
}

export async function saveCourse(values: {
  code: string;
  name: string;
  termId: number;
  notes: string;
}): Promise<Course> {
  const course = await prisma.course.create({
    data: {
      code: values.code,
      name: values.name,
      notes: values.notes,
      termId: values.termId,
    },
    include: { term: { select: { name: true } } },
  });
  return mapCourse(course);
}

export async function updateCourse(
  id: number,
  values: {
    code: string;
    name: string;
    termId: number;
    notes: string;
  },
): Promise<Course | undefined> {
  try {
    const course = await prisma.course.update({
      where: { id },
      data: {
        code: values.code,
        name: values.name,
        notes: values.notes,
        termId: values.termId,
      },
      include: { term: { select: { name: true } } },
    });
    return mapCourse(course);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2025"
    ) {
      return undefined;
    }
    throw error;
  }
}

export async function deleteCourse(id: number): Promise<boolean> {
  try {
    await prisma.course.delete({ where: { id } });
    return true;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2025"
    ) {
      return false;
    }
    throw error;
  }
}

function mapCourse(course: {
  id: number;
  code: string;
  name: string;
  notes: string;
  termId: number;
  term: { name: string };
}): Course {
  return {
    id: course.id,
    code: course.code,
    name: course.name,
    termId: course.termId,
    term: course.term.name,
    notes: course.notes,
  };
}
