import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { collectPostgresMetrics } from "@/lib/monitoring/collector";
import { evaluateMetrics, recordConnectionFailure } from "@/lib/monitoring/alert-engine";
import { MonitoringScheduler } from "@/lib/monitoring/scheduler";
import { normalizeUserSettings } from "@/lib/settings";

const SCHEDULER_INTERVAL_MS = 1_000;

async function runMonitoringCycle() {
  const connections = await prisma.databaseConnection.findMany({
    where: { isEnabled: true },
    include: { user: { select: { settings: true } } },
  });
  for (const connection of connections) {
    const settings = normalizeUserSettings(connection.user.settings);
    if (
      connection.lastCheckedAt &&
      Date.now() - connection.lastCheckedAt.getTime() < settings.monitoringIntervalSeconds * 1000
    ) {
      continue;
    }

    try {
      const metrics = await collectPostgresMetrics(connection);
      const last = await prisma.monitoringMetric.findFirst({
        where: { connectionId: connection.id },
        orderBy: { collectedAt: "desc" },
      });
      const elapsedSeconds = last
        ? Math.max(1, (Date.now() - last.collectedAt.getTime()) / 1000)
        : 10;
      const transactionsPerSecond = last
        ? Number(metrics.commits - last.commits + metrics.rollbacks - last.rollbacks) / elapsedSeconds
        : 0;
      await prisma.monitoringMetric.create({
        data: {
          connectionId: connection.id,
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
        where: { id: connection.id },
        data: { status: "HEALTHY", lastCheckedAt: new Date(), connectionError: null },
      });
      await evaluateMetrics(connection.id, connection.userId, metrics, settings);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Metric collection failed";
      await prisma.databaseConnection.update({
        where: { id: connection.id },
        data: { status: "OFFLINE", lastCheckedAt: new Date(), connectionError: message },
      });
      await recordConnectionFailure(connection.id, connection.userId, message, settings);
    }
  }
}

const scheduler = new MonitoringScheduler(runMonitoringCycle, SCHEDULER_INTERVAL_MS);
scheduler.start();
void scheduler.runOnce();

async function shutdown() {
  scheduler.stop();
  await prisma.$disconnect();
  process.exit(0);
}

process.once("SIGINT", () => void shutdown());
process.once("SIGTERM", () => void shutdown());
