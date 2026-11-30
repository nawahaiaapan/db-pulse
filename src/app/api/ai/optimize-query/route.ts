import { z } from "zod";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { getGeminiClient } from "@/lib/ai/gemini";
import { BASE_CONTEXT } from "@/lib/ai/prompts";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const parsed = z.object({ sql: z.string().trim().min(1).max(10000), plan: z.unknown().optional() }).safeParse(await request.json());
  if (!parsed.success) return jsonError("SQL is required.", 422, "VALIDATION_ERROR");
  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${BASE_CONTEXT}\nAnalyze the following PostgreSQL SQL and optional execution plan. Return confirmed issues and possible causes separately. Include suggested SQL or indexes as unexecuted suggestions only.\nSQL:\n${parsed.data.sql}\nPlan:\n${JSON.stringify(parsed.data.plan ?? null)}`,
    });
    return jsonSuccess({ analysis: response.text });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "AI unavailable", 503, "AI_UNAVAILABLE");
  }
}
