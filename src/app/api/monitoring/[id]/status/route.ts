import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const connection = await prisma.databaseConnection.findFirst({
    where: { id, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const latest = await prisma.monitoringMetric.findFirst({
    where: { connectionId: id },
    orderBy: { collectedAt: "desc" },
  });
  return jsonSuccess({
    id: connection.id,
    name: connection.name,
    status: connection.status,
    lastCheckedAt: connection.lastCheckedAt,
    connectionError: connection.status === "OFFLINE" ? connection.connectionError : null,
    latest,
  });
}
