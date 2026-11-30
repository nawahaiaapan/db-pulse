import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const connection = await prisma.databaseConnection.findFirst({ where: { id, userId: user.id } });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const limit = Math.min(500, Number(new URL(request.url).searchParams.get("limit") ?? 100));

  const metrics = await prisma.monitoringMetric.findMany({
    where: { connectionId: id },
    orderBy: { collectedAt: "desc" },
    take: Math.max(1, limit),
  });
  return jsonSuccess(metrics.reverse());
}
