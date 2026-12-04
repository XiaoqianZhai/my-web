"use client";

import { useState, type FormEvent } from "react";
import {
  ASSIGNMENT_STATUSES,
  formatDueDate,
  type Assignment,
  type AssignmentStatus,
} from "@/lib/assignments";
import FormField from "./FormField";
import SelectField from "./SelectField";

type AssignmentFormValues = {
  title: string;
  dueDate: string;
  status: AssignmentStatus;
};

const initialAssignmentFormValues: AssignmentFormValues = {
  title: "",
  dueDate: "",
  status: "ASSIGNED",
};

const primaryButtonClasses =
  "rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50";

const secondaryButtonClasses =
  "rounded-full border border-black/15 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/5 disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/10";

export default function AssignmentsManager({
  courseId,
  initialAssignments,
}: {
  courseId: number;
  initialAssignments: Assignment[];
}) {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [values, setValues] = useState(initialAssignmentFormValues);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof AssignmentFormValues, string>>
  >({});
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  function updateValue<K extends keyof AssignmentFormValues>(
    field: K,
    value: AssignmentFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function clearMessages() {
    setFieldErrors({});
    setErrorMessage("");
    setStatusMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    clearMessages();

    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, courseId }),
      });

      if (response.ok) {
        const created = (await response.json()) as Assignment;
        setAssignments((prev) =>
          [...prev, created].sort((a, b) =>
            a.dueDate === b.dueDate ? a.id - b.id : a.dueDate < b.dueDate ? -1 : 1,
          ),
        );
        setValues(initialAssignmentFormValues);
        setStatusMessage("Assignment added.");
        return;
      }

      const body = await response.json().catch(() => null);

      if (response.status === 400 && body?.errors) {
        setFieldErrors(body.errors);
        return;
      }

      setErrorMessage(
        body?.error ??
          "Something went wrong saving the assignment. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Could not reach the server. Please check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleMarkDone(id: number) {
    setBusyId(id);
    clearMessages();

    try {
      const response = await fetch(`/api/assignments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "GRADED" }),
      });

      if (response.ok) {
        const updated = (await response.json()) as Assignment;
        setAssignments((prev) =>
          prev.map((assignment) =>
            assignment.id === updated.id ? updated : assignment,
          ),
        );
        setStatusMessage("Assignment marked done.");
        return;
      }

      const body = await response.json().catch(() => null);
      setErrorMessage(
        body?.error ??
          "Something went wrong updating the assignment. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Could not reach the server. Please check your connection and try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this assignment? This cannot be undone.")) {
      return;
    }

    setBusyId(id);
    clearMessages();

    try {
      const response = await fetch(`/api/assignments/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAssignments((prev) =>
          prev.filter((assignment) => assignment.id !== id),
        );
        setStatusMessage("Assignment deleted.");
        return;
      }

      const body = await response.json().catch(() => null);
      setErrorMessage(
        body?.error ??
          "Something went wrong deleting the assignment. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Could not reach the server. Please check your connection and try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <h2 className="text-xl font-semibold tracking-tight">New assignment</h2>

        <FormField
          id="assignment-title"
          label="Title"
          name="title"
          value={values.title}
          onChange={(event) => updateValue("title", event.target.value)}
          error={fieldErrors.title}
        />

        <FormField
          id="assignment-due-date"
          label="Due date"
          name="dueDate"
          type="date"
          value={values.dueDate}
          onChange={(event) => updateValue("dueDate", event.target.value)}
          error={fieldErrors.dueDate}
        />

        <SelectField
          id="assignment-status"
          label="Status"
          name="status"
          options={ASSIGNMENT_STATUSES.map((status) => ({
            value: status,
            label:
              status.charAt(0) + status.slice(1).toLowerCase(),
          }))}
          value={values.status}
          onChange={(event) =>
            updateValue("status", event.target.value as AssignmentStatus)
          }
          error={fieldErrors.status}
        />

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-600/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400"
          >
            {errorMessage}
          </p>
        )}
        {statusMessage && (
          <p
            role="status"
            className="rounded-lg border border-green-600/30 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400"
          >
            {statusMessage}
          </p>
        )}

        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? "Saving…" : "Add assignment"}
        </button>
      </form>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight">
          Assignments ({assignments.length})
        </h2>
        {assignments.length === 0 && (
          <p className="text-foreground/80">No assignments yet.</p>
        )}
        {assignments.map((assignment) => (
          <article
            key={assignment.id}
            className="rounded-2xl border border-black/10 p-6 dark:border-white/15"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg font-semibold tracking-tight">
                {assignment.title}
              </h3>
              <p className="text-sm text-foreground/60">
                Due {formatDueDate(assignment.dueDate)}
              </p>
            </div>
            <p className="mt-2 text-sm text-foreground/80">
              Status: {assignment.status.toLowerCase()}
            </p>
            <div className="mt-4 flex gap-3">
              {assignment.status !== "GRADED" && (
                <button
                  type="button"
                  onClick={() => handleMarkDone(assignment.id)}
                  disabled={busyId === assignment.id}
                  className={secondaryButtonClasses}
                >
                  {busyId === assignment.id ? "Saving…" : "Mark done"}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDelete(assignment.id)}
                disabled={busyId === assignment.id}
                className={`${secondaryButtonClasses} text-red-600 dark:text-red-400`}
              >
                {busyId === assignment.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
