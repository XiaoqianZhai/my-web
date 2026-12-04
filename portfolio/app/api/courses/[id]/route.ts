import { NextResponse } from "next/server";
import {
  deleteCourse,
  getCourseById,
  updateCourse,
  validateCourse,
} from "@/lib/courses";
import { termExists } from "@/lib/terms";
import { readJsonObject } from "@/lib/read-json-object";

export async function GET(
  request: Request,
  context: RouteContext<"/api/courses/[id]">,
) {
  const { id } = await context.params;
  const pathname = new URL(request.url).pathname;

  const courseId = Number.parseInt(id, 10);
  if (Number.isNaN(courseId) || courseId < 1) {
    console.log(`GET ${pathname} 404`);
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  try {
    const course = await getCourseById(courseId);
    if (!course) {
      console.log(`GET ${pathname} 404`);
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    console.log(`GET ${pathname} 200`);
    return NextResponse.json(course);
  } catch (error) {
    console.error("Failed to read course:", error);
    console.log(`GET ${pathname} 500`);
    return NextResponse.json(
      { error: "Something went wrong on the server while reading the course." },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/courses/[id]">,
) {
  const { id } = await context.params;
  const pathname = new URL(request.url).pathname;

  const courseId = Number.parseInt(id, 10);
  if (Number.isNaN(courseId) || courseId < 1) {
    console.log(`PUT ${pathname} 404`);
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const parsed = await readJsonObject(request);
  if (parsed.error) {
    console.log(`PUT ${pathname} ${parsed.error.status}`);
    return parsed.error;
  }

  const record = parsed.object;
  const values = {
    code: typeof record.code === "string" ? record.code : "",
    name: typeof record.name === "string" ? record.name : "",
    termId: parseId(record.termId),
    notes: typeof record.notes === "string" ? record.notes : "",
  };

  const fieldErrors = validateCourse(values);
  if (Object.keys(fieldErrors).length > 0) {
    console.log(`PUT ${pathname} 400`);
    return NextResponse.json({ errors: fieldErrors }, { status: 400 });
  }

  if (!(await termExists(values.termId))) {
    console.log(`PUT ${pathname} 400`);
    return NextResponse.json(
      { errors: { termId: "That term doesn't exist." } },
      { status: 400 },
    );
  }

  try {
    const updated = await updateCourse(courseId, {
      code: values.code.trim(),
      name: values.name.trim(),
      termId: values.termId,
      notes: values.notes.trim(),
    });
    if (!updated) {
      console.log(`PUT ${pathname} 404`);
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    console.log(`PUT ${pathname} 200`);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update course:", error);
    console.log(`PUT ${pathname} 500`);
    return NextResponse.json(
      { error: "Something went wrong on the server while updating the course." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext<"/api/courses/[id]">,
) {
  const { id } = await context.params;
  const pathname = new URL(request.url).pathname;

  const courseId = Number.parseInt(id, 10);
  if (Number.isNaN(courseId) || courseId < 1) {
    console.log(`DELETE ${pathname} 404`);
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  try {
    const deleted = await deleteCourse(courseId);
    if (!deleted) {
      console.log(`DELETE ${pathname} 404`);
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    console.log(`DELETE ${pathname} 200`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete course:", error);
    console.log(`DELETE ${pathname} 500`);
    return NextResponse.json(
      { error: "Something went wrong on the server while deleting the course." },
      { status: 500 },
    );
  }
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
