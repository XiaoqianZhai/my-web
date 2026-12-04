import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAssignmentsForCourse } from "@/lib/assignments";
import { getCourseById } from "@/lib/courses";
import AssignmentsManager from "@/components/AssignmentsManager";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/courses/[id]">): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourseById(Number.parseInt(id, 10));
  if (!course) return {};
  return { title: `${course.code}: ${course.name}` };
}

export default async function CourseDetailPage(
  props: PageProps<"/courses/[id]">,
) {
  const { id } = await props.params;

  const courseId = Number.parseInt(id, 10);
  if (Number.isNaN(courseId) || courseId < 1) {
    notFound();
  }

  const course = await getCourseById(courseId);
  if (!course) {
    notFound();
  }

  const assignments = await getAssignmentsForCourse(courseId);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {course.code}: {course.name}
        </h1>
        <p className="text-sm text-foreground/60">{course.term}</p>
        <p className="text-foreground/80">{course.notes}</p>
      </div>

      <AssignmentsManager courseId={course.id} initialAssignments={assignments} />

      <Link
        href="/courses"
        className="inline-block text-sm font-medium underline underline-offset-4"
      >
        ← Back to courses
      </Link>
    </section>
  );
}
