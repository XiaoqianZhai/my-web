import Link from "next/link";
import type { Course } from "@/lib/courses";

export default function CourseCard({ course }: { course: Course }) {
  return (
    <article className="rounded-2xl border border-black/10 p-6 transition-colors hover:border-black/30 dark:border-white/15 dark:hover:border-white/30">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-xl font-semibold tracking-tight">
          <Link
            href={`/courses/${course.id}`}
            className="underline-offset-4 hover:underline"
          >
            {course.code}: {course.name}
          </Link>
        </h2>
        <p className="text-sm text-foreground/60">{course.term}</p>
      </div>
      <p className="mt-2 text-foreground/80">{course.notes}</p>
      <p className="mt-3">
        <Link
          href={`/courses/${course.id}`}
          className="text-sm font-medium underline underline-offset-4"
        >
          View assignments →
        </Link>
      </p>
    </article>
  );
}
