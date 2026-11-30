import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { getGeminiClient } from "@/lib/ai/gemini";
import { BASE_CONTEXT } from "@/lib/ai/prompts";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const reports = await prisma.aIReport.findMany({
    where: { userId: user.id },
    include: { connection: { select: { id: true, name: true } } },
    orderBy: { generatedAt: "desc" },
  });
  return jsonSuccess(reports);
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const parsed = z.object({ connectionId: z.string().min(1) }).safeParse(await request.json());
  if (!parsed.success) return jsonError("Database connection is required.", 422, "VALIDATION_ERROR");
  const connection = await prisma.databaseConnection.findFirst({
    where: { id: parsed.data.connectionId, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const [metrics, alerts, slowQueries] = await Promise.all([
    prisma.monitoringMetric.findMany({ where: { connectionId: connection.id }, orderBy: { collectedAt: "desc" }, take: 30 }),
    prisma.alert.findMany({ where: { connectionId: connection.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.queryLog.findMany({ where: { connectionId: connection.id, executionTimeMs: { gte: 1000 } }, orderBy: { executionTimeMs: "desc" }, take: 20 }),
  ]);
  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${BASE_CONTEXT}\nGenerate a concise structured database health report with title, summary, health score, confirmed findings, possible causes, and prioritized recommendations. Context:\n${JSON.stringify({ connection: { name: connection.name, status: connection.status }, metrics, alerts, slowQueries })}`,
    });
    const summary = response.text ?? "Database health report generated.";
    const report = await prisma.aIReport.create({
      data: {
        userId: user.id,
        connectionId: connection.id,
        title: `${connection.name} Health Report`,
        summary,
        recommendations: {
          source: "Gemini",
          contextMetricCount: metrics.length,
          contextAlertCount: alerts.length,
        },
        healthScore: null,
        structuredData: JSON.parse(JSON.stringify({
          metrics,
          alerts,
          slowQueries,
        }, (_, value) => typeof value === "bigint" ? value.toString() : value)) as object,
      },
    });
    return jsonSuccess(report, 201);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Report generation unavailable", 503, "AI_UNAVAILABLE");
  }
}
