import { NextResponse } from "next/server";
import {
  deleteAssignment,
  isAssignmentStatus,
  updateAssignmentStatus,
} from "@/lib/assignments";
import { readJsonObject } from "@/lib/read-json-object";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/assignments/[id]">,
) {
  const { id } = await context.params;
  const pathname = new URL(request.url).pathname;

  const assignmentId = parseRouteId(id);
  if (assignmentId === null) {
    console.log(`PATCH ${pathname} 404`);
    return NextResponse.json(
      { error: "Assignment not found." },
      { status: 404 },
    );
  }

  const parsed = await readJsonObject(request);
  if (parsed.error) {
    console.log(`PATCH ${pathname} ${parsed.error.status}`);
    return parsed.error;
  }

  if (!isAssignmentStatus(parsed.object.status)) {
    console.log(`PATCH ${pathname} 400`);
    return NextResponse.json(
      { errors: { status: "Pick a valid status." } },
      { status: 400 },
    );
  }

  try {
    const updated = await updateAssignmentStatus(
      assignmentId,
      parsed.object.status,
    );
    if (!updated) {
      console.log(`PATCH ${pathname} 404`);
      return NextResponse.json(
        { error: "Assignment not found." },
        { status: 404 },
      );
    }
    console.log(`PATCH ${pathname} 200`);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update assignment:", error);
    console.log(`PATCH ${pathname} 500`);
    return NextResponse.json(
      {
        error:
          "Something went wrong on the server while updating the assignment.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext<"/api/assignments/[id]">,
) {
  const { id } = await context.params;
  const pathname = new URL(request.url).pathname;

  const assignmentId = parseRouteId(id);
  if (assignmentId === null) {
    console.log(`DELETE ${pathname} 404`);
    return NextResponse.json(
      { error: "Assignment not found." },
      { status: 404 },
    );
  }

  try {
    const deleted = await deleteAssignment(assignmentId);
    if (!deleted) {
      console.log(`DELETE ${pathname} 404`);
      return NextResponse.json(
        { error: "Assignment not found." },
        { status: 404 },
      );
    }
    console.log(`DELETE ${pathname} 200`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete assignment:", error);
    console.log(`DELETE ${pathname} 500`);
    return NextResponse.json(
      {
        error:
          "Something went wrong on the server while deleting the assignment.",
      },
      { status: 500 },
    );
  }
}

function parseRouteId(value: string): number | null {
  const id = Number.parseInt(value, 10);
  if (Number.isNaN(id) || id < 1) {
    return null;
  }
  return id;
}
