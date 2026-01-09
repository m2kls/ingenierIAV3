export async function GET() {
  return Response.json({
    ok: true,
    provider: (process.env.LLM_PROVIDER || "demo").toLowerCase(),
    model: process.env.OPENAI_MODEL || null
  });
}
