import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subjectId = searchParams.get("subjectId");
  if (!subjectId) return Response.json([]);
  const chats = await prisma.chat.findMany({
    where: { subjectId },
    orderBy: { updatedAt: "desc" },
    include: { messages: { orderBy: { createdAt: "asc" } } }
  });
  return Response.json(chats);
}

export async function POST(req: Request) {
  const body = await req.json();
  const schema = z.object({ subjectId: z.string().min(1), title: z.string().min(1).max(80).optional() });
  const { subjectId, title } = schema.parse(body);
  const chat = await prisma.chat.create({ data: { subjectId, title: title ?? "Nuevo chat" } });
  return Response.json(chat);
}
