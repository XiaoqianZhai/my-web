import { NextResponse } from "next/server";
import {
  courseExists,
  isAssignmentStatus,
  isUniqueConstraintError,
  isValidDueDate,
  saveAssignment,
} from "@/lib/assignments";
import { readJsonObject } from "@/lib/read-json-object";

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname;

  const parsed = await readJsonObject(request);
  if (parsed.error) {
    console.log(`POST ${pathname} ${parsed.error.status}`);
    return parsed.error;
  }

  const record = parsed.object;
  const values = {
    title: typeof record.title === "string" ? record.title : "",
    dueDate: typeof record.dueDate === "string" ? record.dueDate : "",
    status: isAssignmentStatus(record.status) ? record.status : "",
    courseId: parseId(record.courseId),
  };

  const fieldErrors = validate(values);
  if (!isAssignmentStatus(values.status) || Object.keys(fieldErrors).length > 0) {
    console.log(`POST ${pathname} 400`);
    return NextResponse.json({ errors: fieldErrors }, { status: 400 });
  }

  if (!(await courseExists(values.courseId))) {
    console.log(`POST ${pathname} 400`);
    return NextResponse.json(
      { errors: { courseId: "That course doesn't exist." } },
      { status: 400 },
    );
  }

  try {
    const assignment = await saveAssignment({
      title: values.title.trim(),
      dueDate: values.dueDate,
      status: values.status,
      courseId: values.courseId,
    });
    console.log(`POST ${pathname} 201`);
    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      console.log(`POST ${pathname} 409`);
      return NextResponse.json(
        {
          errors: {
            title: "You already have an assignment with this title in this course.",
          },
        },
        { status: 409 },
      );
    }
    console.error("Failed to save assignment:", error);
    console.log(`POST ${pathname} 500`);
    return NextResponse.json(
      {
        error:
          "Something went wrong on the server while saving the assignment.",
      },
      { status: 500 },
    );
  }
}

function validate(values: {
  title: string;
  dueDate: string;
  status: string;
  courseId: number;
}) {
  const errors: {
    title?: string;
    dueDate?: string;
    status?: string;
    courseId?: string;
  } = {};

  if (!values.title.trim()) {
    errors.title = "Title can't be blank.";
  }
  if (!isValidDueDate(values.dueDate)) {
    errors.dueDate = "Enter a valid due date (YYYY-MM-DD).";
  }
  if (!isAssignmentStatus(values.status)) {
    errors.status = "Pick a valid status.";
  }
  if (!Number.isInteger(values.courseId) || values.courseId < 1) {
    errors.courseId = "Pick a course.";
  }

  return errors;
}

function parseId(value: unknown): number {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    return Number(value);
  }
  return Number.NaN;
}
