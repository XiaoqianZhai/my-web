import { prisma } from "@/lib/prisma";

export type Term = {
  id: number;
  name: string;
};

export async function getTerms(): Promise<Term[]> {
  const terms = await prisma.term.findMany({
    orderBy: { id: "asc" },
  });
  return terms.map((term) => ({
    id: term.id,
    name: term.name,
  }));
}

export async function termExists(id: number): Promise<boolean> {
  const count = await prisma.term.count({ where: { id } });
  return count > 0;
}
