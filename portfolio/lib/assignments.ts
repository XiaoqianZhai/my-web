import { prisma } from "@/lib/prisma";

export const ASSIGNMENT_STATUSES = ["ASSIGNED", "SUBMITTED", "GRADED"] as const;

export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export type Assignment = {
  id: number;
  title: string;
  dueDate: string;
  status: AssignmentStatus;
  courseId: number;
};

export type AssignmentFieldErrors = Partial<
  Record<"title" | "dueDate" | "status" | "courseId", string>
>;

export function isAssignmentStatus(value: unknown): value is AssignmentStatus {
  return (
    typeof value === "string" &&
    (ASSIGNMENT_STATUSES as readonly string[]).includes(value)
  );
}

export function isValidDueDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function formatDueDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00.000Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export async function getAssignmentsForCourse(
  courseId: number,
): Promise<Assignment[]> {
  const assignments = await prisma.assignment.findMany({
    where: { courseId },
    orderBy: [{ dueDate: "asc" }, { id: "asc" }],
  });
  return assignments.map(mapAssignment);
}

export async function getAssignmentById(
  id: number,
): Promise<Assignment | undefined> {
  const assignment = await prisma.assignment.findUnique({ where: { id } });
  return assignment ? mapAssignment(assignment) : undefined;
}

export async function saveAssignment(values: {
  title: string;
  dueDate: string;
  status: AssignmentStatus;
  courseId: number;
}): Promise<Assignment> {
  const assignment = await prisma.assignment.create({
    data: {
      title: values.title,
      dueDate: new Date(`${values.dueDate}T00:00:00.000Z`),
      status: values.status,
      courseId: values.courseId,
    },
  });
  return mapAssignment(assignment);
}

export async function updateAssignmentStatus(
  id: number,
  status: AssignmentStatus,
): Promise<Assignment | undefined> {
  try {
    const assignment = await prisma.assignment.update({
      where: { id },
      data: { status },
    });
    return mapAssignment(assignment);
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return undefined;
    }
    throw error;
  }
}

export async function deleteAssignment(id: number): Promise<boolean> {
  try {
    await prisma.assignment.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return false;
    }
    throw error;
  }
}

export async function courseExists(id: number): Promise<boolean> {
  const count = await prisma.course.count({ where: { id } });
  return count > 0;
}

function mapAssignment(assignment: {
  id: number;
  title: string;
  dueDate: Date;
  status: string;
  courseId: number;
}): Assignment {
  return {
    id: assignment.id,
    title: assignment.title,
    dueDate: assignment.dueDate.toISOString().slice(0, 10),
    status: assignment.status as AssignmentStatus,
    courseId: assignment.courseId,
  };
}

export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

function isRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2025"
  );
}
