import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const termName = "Fall 2026";
const courseCode = "ISBA 2438";
const courseName = "AI Assisted Software Development";

async function main() {
  const term = await prisma.term.upsert({
    where: { name: termName },
    update: {},
    create: { name: termName },
  });

  const course = await prisma.course.upsert({
    where: { termId_code: { termId: term.id, code: courseCode } },
    update: { name: courseName },
    create: {
      code: courseCode,
      name: courseName,
      notes: "Building a Next.js portfolio with the Viber coding agent.",
      termId: term.id,
    },
  });

  await prisma.assignment.upsert({
    where: {
      courseId_title: { courseId: course.id, title: "Assignment 2 Portfolio Website" },
    },
    update: { dueDate: new Date("2026-09-18T00:00:00.000Z"), status: "GRADED" },
    create: {
      title: "Assignment 2 Portfolio Website",
      dueDate: new Date("2026-09-18T00:00:00.000Z"),
      status: "GRADED",
      courseId: course.id,
    },
  });

  await prisma.assignment.upsert({
    where: {
      courseId_title: { courseId: course.id, title: "Midterm Expanded Portfolio" },
    },
    update: { dueDate: new Date("2026-10-16T00:00:00.000Z"), status: "GRADED" },
    create: {
      title: "Midterm Expanded Portfolio",
      dueDate: new Date("2026-10-16T00:00:00.000Z"),
      status: "GRADED",
      courseId: course.id,
    },
  });

  await prisma.assignment.upsert({
    where: {
      courseId_title: { courseId: course.id, title: "Assignment 3 Database Application" },
    },
    update: { dueDate: new Date("2026-12-11T00:00:00.000Z"), status: "ASSIGNED" },
    create: {
      title: "Assignment 3 Database Application",
      dueDate: new Date("2026-12-11T00:00:00.000Z"),
      status: "ASSIGNED",
      courseId: course.id,
    },
  });

  console.log(`Seeded ${termName} / ${courseCode} with 3 assignments.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
