import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { buildStructuredAnswer, generateDemoAnswer } from "@/lib/solver";

async function generateOpenAIAnswer(subjectName: string, mode: "step" | "fast", userMessage: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return "Falta OPENAI_API_KEY en variables de entorno.";

  const system = [
    "Eres un tutor universitario de ingeniería/física/matemáticas.",
    "Responde SIEMPRE con rigor y claridad.",
    "Define todas las variables antes de usarlas, con unidades si procede.",
    "Explica el método/teorema/ley utilizado y por qué aplica.",
    "Desarrolla paso a paso (modo step) o conciso (modo fast), sin saltos lógicos.",
    "Incluye comprobación dimensional y casos límite cuando aplique.",
    `Asignatura activa: ${subjectName}.`,
    `Modo: ${mode === "step" ? "PASO A PASO" : "RÁPIDO"}.`
  ].join("\n");

  const model = process.env.OPENAI_MODEL || "gpt-5-chat-latest";
  const isGpt5 = model.startsWith("gpt-5");
  const payload: any = {
    model,
    input: [
      { role: "system", content: system },
      { role: "user", content: userMessage }
    ],
    // Keep responses compact but complete
    max_output_tokens: mode === "step" ? 900 : 450
  };

  // GPT‑5 supports reasoning controls; we tune them for engineering explanations.
  if (isGpt5) {
    payload.reasoning_effort = mode === "step" ? "high" : "low";
    payload.verbosity = mode === "step" ? "high" : "low";
  }

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const t = await res.text();
    return `Error del proveedor: ${res.status} ${t}`;
  }

  const data: any = await res.json();
  const direct = data.output_text;
  if (typeof direct === "string" && direct.trim()) return direct;

  try {
    const parts: string[] = [];
    for (const item of (data.output || [])) {
      if (item.type === "message") {
        for (const c of (item.content || [])) {
          if (c.type === "output_text" && c.text) parts.push(c.text);
        }
      }
    }
    return parts.join("\n").trim() || "No se pudo extraer texto de la respuesta.";
  } catch {
    return "No se pudo parsear la respuesta del proveedor.";
  }
}

export async function POST(req: Request) {
  const body = await req.json();
  const schema = z.object({
    chatId: z.string().min(1),
    subjectName: z.string().min(1),
    mode: z.enum(["step", "fast"]).default("step"),
    message: z.string().min(1).max(12000)
  });
  const { chatId, subjectName, mode, message } = schema.parse(body);

  await prisma.message.create({ data: { chatId, role: "user", content: message } });

  const provider = (process.env.LLM_PROVIDER || "demo").toLowerCase();
  const core =
    provider === "openai"
      ? await generateOpenAIAnswer(subjectName, mode, message)
      : generateDemoAnswer(subjectName, message);

  const assistantContent = buildStructuredAnswer(subjectName, mode, message, core);

  await prisma.message.create({ data: { chatId, role: "assistant", content: assistantContent } });
  await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });

  return Response.json({ content: assistantContent });
}
