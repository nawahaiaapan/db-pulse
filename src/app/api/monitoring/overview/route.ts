import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");

  const connections = await prisma.databaseConnection.findMany({
    where: { userId: user.id },
    include: {
      metrics: { orderBy: { collectedAt: "desc" }, take: 1 },
      _count: { select: { alerts: true, queryLogs: true } },
    },
  });
  const openAlerts = await prisma.alert.count({
    where: { userId: user.id, status: "OPEN" },
  });
  return jsonSuccess({
    connections: connections.map(({ encryptedCredentials, ...connection }) => ({
      ...connection,
      latestMetric: connection.metrics[0] ?? null,
    })),
    openAlerts,
  });
}
