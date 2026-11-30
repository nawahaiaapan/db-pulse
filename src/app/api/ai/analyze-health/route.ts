import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { getGeminiClient } from "@/lib/ai/gemini";
import { BASE_CONTEXT } from "@/lib/ai/prompts";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const parsed = z.object({ connectionId: z.string().min(1) }).safeParse(await request.json());
  if (!parsed.success) return jsonError("Database connection is required.", 422, "VALIDATION_ERROR");
  const connection = await prisma.databaseConnection.findFirst({
    where: { id: parsed.data.connectionId, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const metrics = await prisma.monitoringMetric.findMany({
    where: { connectionId: connection.id },
    orderBy: { collectedAt: "desc" },
    take: 30,
  });
  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${BASE_CONTEXT}\nAnalyze this actual PostgreSQL monitoring snapshot. Return: health score (0-100), confirmed findings, possible causes, and prioritized recommendations.\nContext:\n${JSON.stringify({ connection: { name: connection.name, status: connection.status }, metrics })}`,
    });
    return jsonSuccess({ analysis: response.text, data: { metricCount: metrics.length, status: connection.status } });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "AI unavailable", 503, "AI_UNAVAILABLE");
  }
}
