import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { getGeminiClient } from "@/lib/ai/gemini";
import { BASE_CONTEXT } from "@/lib/ai/prompts";

const requestSchema = z.object({
  message: z.string().trim().min(2).max(4000),
  connectionId: z.string().optional(),
  sessionId: z.string().optional(),
});

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Please enter a valid question.", 422, "VALIDATION_ERROR");

  let connection = null;
  let metrics = null;
  let alerts = null;
  if (parsed.data.connectionId) {
    connection = await prisma.databaseConnection.findFirst({
      where: { id: parsed.data.connectionId, userId: user.id },
      select: { id: true, name: true, host: true, databaseName: true, status: true },
    });
    if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
    metrics = await prisma.monitoringMetric.findMany({
      where: { connectionId: connection.id },
      orderBy: { collectedAt: "desc" },
      take: 12,
    });
    alerts = await prisma.alert.findMany({
      where: { connectionId: connection.id, status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  }

  let sessionId = parsed.data.sessionId;
  if (!sessionId) {
    const session = await prisma.chatSession.create({
      data: {
        userId: user.id,
        connectionId: parsed.data.connectionId ?? null,
        title: parsed.data.message.slice(0, 80),
      },
    });
    sessionId = session.id;
  } else {
    const owned = await prisma.chatSession.findFirst({ where: { id: sessionId, userId: user.id } });
    if (!owned) return jsonError("Chat session not found.", 404, "NOT_FOUND");
  }

  await prisma.chatMessage.create({
    data: { sessionId, role: "USER", content: parsed.data.message },
  });

  try {
    const ai = getGeminiClient();
    const prompt = `${BASE_CONTEXT}\n\nDatabase context:\n${JSON.stringify({ connection, metrics, alerts })}\n\nUser question:\n${parsed.data.message}`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const content = response.text ?? "I could not generate a response.";
    await prisma.chatMessage.create({
      data: {
        sessionId,
        role: "ASSISTANT",
        content,
        contextJson: {
          connection: connection ?? null,
          metricCount: metrics?.length ?? 0,
          alertCount: alerts?.length ?? 0,
        },
      },
    });
    return jsonSuccess({ sessionId, content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI service unavailable";
    return jsonError(message, 503, "AI_UNAVAILABLE");
  }
}
