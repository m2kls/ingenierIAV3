import { prisma } from "@/lib/prisma";
import { z } from "zod";

const DEFAULT_SUBJECTS = ["Matemáticas", "Física", "Mecánica", "Electromagnetismo", "Termodinámica", "Métodos Numéricos"];

export async function GET() {
  const count = await prisma.subject.count();
  if (count === 0) {
    for (const name of DEFAULT_SUBJECTS) {
      const subject = await prisma.subject.create({ data: { name } });
      await prisma.chat.create({ data: { subjectId: subject.id, title: "Chat 1" } });
    }
  }

  const subjects = await prisma.subject.findMany({ orderBy: { createdAt: "asc" } });
  return Response.json(subjects);
}

export async function POST(req: Request) {
  const body = await req.json();
  const schema = z.object({ name: z.string().min(1).max(64) });
  const { name } = schema.parse(body);

  const subject = await prisma.subject.create({ data: { name } });
  await prisma.chat.create({ data: { subjectId: subject.id, title: "Chat 1" } });

  return Response.json(subject);
}
