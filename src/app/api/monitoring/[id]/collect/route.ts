import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { collectPostgresMetrics } from "@/lib/monitoring/collector";
import { evaluateMetrics, recordConnectionFailure } from "@/lib/monitoring/alert-engine";
import { getUserSettings } from "@/lib/user-settings";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const connection = await prisma.databaseConnection.findFirst({ where: { id, userId: user.id } });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const settings = await getUserSettings(user.id);

  try {
    const metrics = await collectPostgresMetrics(connection);
    const last = await prisma.monitoringMetric.findFirst({
      where: { connectionId: id },
      orderBy: { collectedAt: "desc" },
    });
    const elapsedSeconds = last
      ? Math.max(1, (Date.now() - last.collectedAt.getTime()) / 1000)
      : 10;
    const transactionsPerSecond =
      last
        ? Number(metrics.commits - last.commits + metrics.rollbacks - last.rollbacks) / elapsedSeconds
        : 0;

    const saved = await prisma.monitoringMetric.create({
      data: {
        connectionId: id,
        activeConnections: metrics.activeConnections,
        maxConnections: metrics.maxConnections,
        databaseSizeBytes: metrics.databaseSizeBytes,
        commits: metrics.commits,
        rollbacks: metrics.rollbacks,
        transactionsPerSecond,
        cacheHitRatio: metrics.cacheHitRatio,
        uptimeSeconds: metrics.uptimeSeconds,
        longRunningQueries: metrics.longRunningQueries,
        waitingConnections: metrics.waitingConnections,
        metricsJson: metrics.metricsJson as never,
      },
    });
    await prisma.databaseConnection.update({
      where: { id },
      data: { status: "HEALTHY", lastCheckedAt: new Date(), connectionError: null },
    });
    await evaluateMetrics(id, user.id, metrics, settings);
    return jsonSuccess(saved);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Metric collection failed";
    await prisma.databaseConnection.update({
      where: { id },
      data: { status: "OFFLINE", lastCheckedAt: new Date(), connectionError: message },
    });
    await recordConnectionFailure(id, user.id, message, settings);
    return jsonError(message, 422, "COLLECTION_FAILED");
  }
}
